import { useCallback, useEffect, useRef, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { previewGameApi, showGameApi } from "@/app/api/broadcast/broadcastApi"
import type { GamePreview } from "@/app/api/broadcast/games.types"
import type { DeskEvent, DeskState } from "@/broadcast/types"
import { useRoom } from "@/hooks/broadcast"
import { wait } from "@/ia/wait"
import { CustomToast } from "@/lib/handleToast"

const LOOK_EVERY = 5000
/** Más lento que mirar la sala: el servidor limita cuántas partidas se leen por minuto. */
const RETRY_EVERY = 10_000

/** Un corte de red o del servidor se vuelve a intentar. Un rechazo no va a cambiar. */
const mayPass = (error: Error) => !isAxiosError(error) || !error.response || error.response.status >= 500 || error.response.status === 429

type Options = {
  id: string
  desk: DeskState | null
  /** Se está viendo el resultado o el MVP, en la vista previa o al aire. */
  wanted: boolean
  send: (event: DeskEvent) => Promise<boolean>
  onDesk: (state: DeskState) => void
}

/**
 * Trae las estadísticas de la sala del cruce. Al entrar al resultado se piden solas y, si se sabe de qué lado
 * jugó cada equipo, salen en pantalla. Guardar la partida siempre lo decide una persona.
 */
export function useMatchResult({ id, desk, wanted, send, onDesk }: Options) {
  const { data: room, dataUpdatedAt, refetch } = useRoom(id, desk)
  const [found, setFound] = useState<GamePreview | null>(null)
  /** Salas que se descartaron o guardaron aquí. El servidor también lo anota, pero tarda un momento en llegar. */
  const [skipped, setSkipped] = useState<readonly string[]>([])
  const shown = useRef("")
  const looked = useRef(dataUpdatedAt)
  looked.current = dataUpdatedAt

  const blue = desk?.teams.blue.teamId
  const red = desk?.teams.red.teamId
  const pair = blue && red ? `${blue}-${red}` : ""
  const saved = Boolean(desk?.result.gameId)
  const current = useRef(pair)
  current.current = pair

  const search = useMutation({
    mutationFn: ({ matchId, swap }: { matchId: string; swap?: boolean; pair: string }) => previewGameApi(id, { matchId, swap }),
    onSuccess: (game, asked) => {
      // Mientras respondía se cambió el cruce de la mesa.
      if (asked.pair !== current.current) return
      // Quien eligió el lado ya confirmó: los nombres no hacen falta.
      setFound(asked.swap === undefined ? game : { ...game, sure: true })
    },
  })
  const { mutate: look } = search
  const forget = (matchId: string) => {
    setSkipped((list) => [...list, matchId])
    setFound(null)
  }
  const show = useMutation({
    mutationFn: (payload: { matchId: string; swap: boolean }) => showGameApi(id, payload),
    onSuccess: onDesk,
    // Otra mesa la quitó o la guardó mientras se leía aquí.
    onError: (error, { matchId }) => {
      if (isAxiosError(error) && error.response?.status === 409) forget(matchId)
    },
    retry: (count, error) => count < 3 && mayPass(error),
    retryDelay: 4000,
  })
  const { mutate: putOnScreen } = show
  const waiting = wanted && Boolean(pair) && !saved && !found

  // Otro cruce u otra partida: lo leído ya no sirve.
  useEffect(() => {
    setFound(null)
    shown.current = ""
  }, [pair, saved])

  // Otra mesa la quitó de la pantalla o pasó a la siguiente: aquí tampoco debe volver.
  const rows = Boolean(desk?.result.rows.length)
  const before = useRef({ pair, rows, saved })
  useEffect(() => {
    const { current: last } = before
    before.current = { pair, rows, saved }
    if (last.rows && !rows && !last.saved && last.pair === pair && found) forget(found.matchId)
  }, [pair, rows, saved, found])

  // El reloj de la página se frena cuando OBS la tapa. Este no.
  useEffect(() => {
    if (!waiting) return
    const stop = new AbortController()
    void (async () => {
      while (!stop.signal.aborted) {
        await wait(LOOK_EVERY, stop.signal)
        if (!stop.signal.aborted && Date.now() - looked.current >= LOOK_EVERY) await refetch({ cancelRefetch: false })
      }
    })()
    return () => stop.abort()
  }, [waiting, refetch])

  const done = room?.status === "result" && !room.dismissed ? room.id : null
  const auto = waiting && !search.isPending && done && !skipped.includes(done) ? done : null
  useEffect(() => {
    if (!auto) return
    const stop = new AbortController()
    void (async () => {
      while (!stop.signal.aborted) {
        const game = await previewGameApi(id, { matchId: auto, auto: true, quiet: true }).catch(() => null)
        if (stop.signal.aborted) return
        if (game) return setFound(game)
        await wait(RETRY_EVERY, stop.signal)
      }
    })()
    return () => stop.abort()
  }, [auto, id])

  // Sale en pantalla una vez por partida, y de nuevo si cambia el lado o el nombre que se muestra.
  const key = found?.sure && !saved ? `${found.matchId} ${found.swap} ${desk?.names}` : ""
  useEffect(() => {
    if (!key || !found || shown.current === key) return
    shown.current = key
    putOnScreen({ matchId: found.matchId, swap: found.swap })
  }, [key, found, putOnScreen])

  const find = useCallback(
    (matchId: string) => {
      setFound(null)
      shown.current = ""
      setSkipped((list) => list.filter((item) => item !== matchId))
      look({ matchId, pair })
    },
    [look, pair],
  )

  /** Botón "Pedir ahora": mira la sala en el momento y trae la partida si ya terminó. */
  const ask = async () => {
    const { data } = await refetch()
    if (data?.status === "result") return find(data.id)
    CustomToast.info(data ? "La partida de tu sala todavía no terminó" : "No hay una sala activa para este cruce")
  }

  const confirmSide = (swap: boolean) => {
    if (!found) return
    if (found.swap === swap) setFound({ ...found, sure: true })
    else look({ matchId: found.matchId, swap, pair })
  }

  /** Quita de la pantalla lo leído, sin guardar nada. Aunque todavía no se viera: así no sale en otra mesa. */
  const discard = () => {
    if (found) forget(found.matchId)
    if (!saved) void send({ type: "hideResult" })
  }

  return {
    room,
    found,
    find,
    ask,
    confirmSide,
    forget,
    discard,
    searching: search.isPending,
    /** La sala ya terminó y se están leyendo sus estadísticas. */
    reading: Boolean(auto) || search.isPending || show.isPending,
    /** Se leyeron, pero no llegaron a la pantalla. */
    failed: show.isError && found !== null,
    showAgain: () => found && putOnScreen({ matchId: found.matchId, swap: found.swap }),
  }
}

export type MatchResult = ReturnType<typeof useMatchResult>
