import { useCallback, useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { URL_API } from "@/config"
import { queryKeys } from "@/hooks/queryKeys"
import { withOwnArt } from "./heroArt"
import { deskSocket } from "./socket"
import type { DeskState, HeroCard, ScreenBattle } from "./types"

/** Lee sin avisos en pantalla: un corte de red no puede salir al aire. */
const read = async <T>(path: string): Promise<T> => {
  const response = await fetch(`${URL_API}${path}`)
  if (!response.ok) throw new Error(String(response.status))
  return ((await response.json()) as { data: T }).data
}

const newer = (next: DeskState) => (current: DeskState | null) =>
  current && Date.parse(current.updatedAt) > Date.parse(next.updatedAt) ? current : next

/**
 * Mesa en vivo. Cada vez que vuelve la conexión entra de nuevo a la sala y lee lo último,
 * y nunca reemplaza un estado por otro más viejo.
 */
export function useDeskFeed(id: string, enabled = true) {
  const [state, setState] = useState<DeskState | null>(null)
  const [online, setOnline] = useState(false)
  const [missing, setMissing] = useState(false)
  const put = useCallback((next: DeskState) => setState(newer(next)), [])

  useEffect(() => {
    if (!id || !enabled) return
    let alive = true
    const load = () =>
      read<DeskState>(`/broadcast/${id}`)
        .then((desk) => {
          if (!alive) return
          put(desk)
          setMissing(false)
        })
        .catch((error: Error) => alive && error.message === "404" && setMissing(true))
    const socket = deskSocket()
    socket.on("connect", () => {
      setOnline(true)
      socket.emit("desk:join", { tournamentId: id })
    })
    // Se lee después de entrar a la sala: así no se pierde un cambio entre las dos cosas.
    socket.on("desk:joined", load)
    socket.on("disconnect", () => setOnline(false))
    socket.on("desk:state", (desk: DeskState) => {
      put(desk)
      setMissing(false)
    })
    socket.connect()
    void load()
    return () => {
      alive = false
      socket.disconnect()
    }
  }, [id, enabled, put])

  return { state, put, online, missing }
}

const NO_BATTLES: ScreenBattle[] = []

export function useScreenBattles(id: string, enabled = true) {
  const { data = NO_BATTLES } = useQuery({
    queryKey: queryKeys.broadcast.bracket(id),
    queryFn: () => read<ScreenBattle[]>(`/broadcast/${id}/bracket`),
    enabled: enabled && !!id,
    refetchInterval: 20_000,
    refetchIntervalInBackground: true,
  })
  return data
}

const byName = (rows: HeroCard[]) => ({
  list: [...rows].sort((a, b) => a.name.localeCompare(b.name)),
  map: new Map(rows.map((hero) => [hero.slug, hero])),
})
const ownArt = (rows: HeroCard[]) => byName(rows.map(withOwnArt))
const NO_HEROES = byName([])

export function useHeroes() {
  const { data = NO_HEROES } = useQuery({
    queryKey: queryKeys.broadcast.heroes,
    queryFn: () => read<HeroCard[]>("/broadcast/heroes"),
    select: ownArt,
    staleTime: Infinity,
  })
  return data
}
