import { useCallback, useEffect, useRef, useState } from "react"
import { cellsOf, defaultBoxes, shapeOf, SLOTS } from "@/broadcast/boxes"
import { boardEvent, boardOf, doubtsOf, isDraft, isOther, mergeBoard, trackSlots, type Board, type Track } from "@/broadcast/liveDraft"
import type { DeskEvent, DeskState } from "@/broadcast/types"
import { captureSource, obsConnected, reconnectObs } from "@/ia/obs"
import { EMPTY, judgeShot, loadImage, sameFace, scanShot, type Reading, type Refs, type Scan } from "@/ia/reader"
import { wait } from "@/ia/wait"
import type { DraftMemory } from "./useDraftMemory"

/** Descanso entre lecturas: más corto mientras eligen. */
const PACE = 1200
const IDLE = 3000
const RETRY = 4000
/** Lecturas seguidas sin draft antes de avisar que se espera otro. */
const GONE = 2

const SOURCE_KEY = "dime-draft-source"
const BANS = SLOTS.filter(({ kind }) => kind === "ban").length
const NOBODY: Board = SLOTS.map(() => null)

/** loading: preparando. waiting: el juego no muestra el draft. other: la mesa tiene otro draft. offline: sin OBS. source: OBS no da la imagen. */
export type LivePhase = "off" | "loading" | "waiting" | "reading" | "other" | "offline" | "source"
/** Un lugar por confirmar, con el recorte que se vio. */
export type Ask = { slot: number; scan: Scan; reading: Reading }
/** Respuesta de una persona para un recorte. `shot` la identifica: corregirla la reemplaza. */
type Answer = { scan: Scan; slug: string; shot: string }

const newShot = () => [...crypto.getRandomValues(new Uint8Array(12))].map((byte) => byte.toString(16).padStart(2, "0")).join("")

function readSource() {
  try {
    return localStorage.getItem(SOURCE_KEY) ?? ""
  } catch {
    return ""
  }
}

/** Otro diálogo abierto: la pregunta espera, para no taparlo a medio uso. */
const isBusy = () => !!document.querySelector('[role="dialog"][data-state="open"]:not([data-draft-ask]), [role="alertdialog"][data-state="open"]')

type Input = { desk: DeskState | null; memory: DraftMemory; send: (event: DeskEvent) => Promise<boolean> }

/** Lee el draft de la pantalla del juego en OBS y lo va llenando en la mesa. Pregunta lo que no reconoce. */
export function useLiveDraft({ desk, memory, send }: Input) {
  const { refs, load, learn, share } = memory
  const [on, setOn] = useState(false)
  const [source, setSourceName] = useState(readSource)
  const [phase, setPhase] = useState<LivePhase>("off")
  const [asks, setAsks] = useState<Ask[]>([])
  /** Última lectura del draft, para revisarla. */
  const [tracks, setTracks] = useState<Track[] | null>(null)

  // El bucle dura toda la transmisión: lee siempre lo último sin volver a empezar.
  const latest = useRef({ desk, memory, send })
  latest.current = { desk, memory, send }
  const owned = useRef<Board>(NOBODY)
  const filled = useRef(false)
  const answers = useRef(new Map<number, Answer>())
  const skipped = useRef(new Map<number, Scan>())
  /** Lo que el servidor rechazó: no se insiste con lo mismo. */
  const refused = useRef("")

  const setSource = useCallback((name: string) => {
    setSourceName(name)
    try {
      localStorage.setItem(SOURCE_KEY, name)
    } catch {
      // Sin espacio o en modo privado: vale hasta cerrar.
    }
  }, [])

  const start = useCallback(() => {
    load()
    setPhase("loading")
    setOn(true)
  }, [load])

  const stop = useCallback(() => {
    setOn(false)
    setPhase("off")
    setAsks([])
    setTracks(null)
  }, [])

  useEffect(() => {
    if (!on || !refs || !source) return
    const control = new AbortController()
    void follow(refs, control.signal)
    return () => control.abort()

    async function follow(refs: Refs, signal: AbortSignal) {
      let before: Track[] | null = null
      let misses = GONE

      while (!signal.aborted) {
        let shot: string | null = null
        try {
          shot = await captureSource(source)
        } catch {
          if (signal.aborted) return
          setPhase(obsConnected() ? "source" : "offline")
          if (!obsConnected()) await reconnectObs().catch(() => undefined)
          await wait(RETRY, signal)
          continue
        }
        const next = await look(shot, before, refs, signal)
        if (signal.aborted) return
        if (next) {
          before = next
          misses = 0
          setTracks(next)
          await settle(next)
        } else if (++misses >= GONE) {
          before = null
          setPhase("waiting")
        }
        await wait(next ? PACE : IDLE, signal)
      }
    }

    /** Lee la imagen. Nada si no es la selección de personajes. */
    async function look(shot: string, before: Track[] | null, refs: Refs, signal: AbortSignal): Promise<Track[] | null> {
      const image = await loadImage(shot)
      if (!image || signal.aborted) return null
      const { placed } = latest.current.memory
      const shape = shapeOf(image.naturalWidth, image.naturalHeight)
      const cells = cellsOf(placed[shape] ?? defaultBoxes(shape), image.naturalWidth / image.naturalHeight)

      // Primero solo los bans: durante la partida alcanza para saber que no hay nada que leer.
      const bans = await scanShot(image, cells.slice(0, BANS), SLOTS.slice(0, BANS), refs, signal)
      if (!bans || !isDraft(bans, judgeShot(bans, latest.current.memory.known))) return null
      const picks = await scanShot(image, cells.slice(BANS), SLOTS.slice(BANS), refs, signal)
      if (!picks) return null

      const scans = [...bans, ...picks]
      const readings = judgeShot(scans, latest.current.memory.known).map((reading, slot): Reading => {
        const answer = answers.current.get(slot)
        return answer && sameFace(answer.scan, scans[slot]) ? { ...reading, slug: answer.slug, status: "sure" } : reading
      })
      return trackSlots(before, scans, readings)
    }

    /** Lleva lo leído a la mesa y junta lo que hay que preguntar. */
    async function settle(tracks: Track[]) {
      const { desk, send } = latest.current
      if (!desk) return
      const board = boardOf(desk)
      const has = board.some((slug) => slug !== null)
      if (filled.current && !has) {
        // Vaciaron la mesa: empieza otro draft.
        owned.current = NOBODY
        answers.current.clear()
        skipped.current.clear()
        refused.current = ""
      }
      filled.current = has
      if (isOther(board, tracks)) {
        setPhase("other")
        setAsks([])
        return
      }
      setPhase("reading")

      const next = mergeBoard(board, owned.current, tracks)
      const event = boardEvent(next)
      const key = JSON.stringify(event)
      if (next.some((slug, slot) => slug !== board[slot]) && key !== refused.current) {
        if (await send(event)) owned.current = next.map((slug, slot) => (slug !== board[slot] ? slug : owned.current[slot]))
        else refused.current = key
      }
      // Lo que una persona puso igual que en el juego se sigue como propio: así también acompaña los cambios de lugar.
      owned.current = owned.current.map((slug, slot) => (board[slot] && tracks[slot].reading.status === "sure" && tracks[slot].reading.slug === board[slot] ? board[slot] : slug))

      const open = doubtsOf(board, owned.current, tracks).filter((slot) => {
        const skip = skipped.current.get(slot)
        return !skip || !sameFace(skip, tracks[slot].scan)
      })
      setAsks((current) => {
        // La que está a la vista no cambia de lugar bajo el dedo de quien responde.
        const kept = current.filter(({ slot }) => open.includes(slot))
        if (!kept.length && isBusy()) return current.length ? [] : current
        const fresh = open.filter((slot) => !kept.some((ask) => ask.slot === slot)).map((slot) => ({ slot, scan: tracks[slot].scan, reading: tracks[slot].reading }))
        return kept.length === current.length && !fresh.length ? current : [...kept, ...fresh]
      })
    }
  }, [on, refs, source])

  /** Alguien dijo quién es: se aprende el recorte y se pone en la mesa. */
  const answer = useCallback(
    ({ slot, scan }: Pick<Ask, "slot" | "scan">, slug: string) => {
      const before = answers.current.get(slot)
      const shot = before && sameFace(before.scan, scan) ? before.shot : newShot()
      answers.current.set(slot, { scan, slug, shot })
      setAsks((list) => list.filter((ask) => ask.slot !== slot))
      const { side, kind, index } = SLOTS[slot]
      // Un fondo liso no enseña nada.
      const lesson = scan.flat ? [] : [{ id: `${shot}:${slot}`, shot, slot, kind, slug, pixels: scan.pixels, crop: 3 }]
      learn(lesson)
      share(lesson)
      const { desk, send } = latest.current
      const heroSlug = slug === EMPTY ? null : slug
      if (!desk || boardOf(desk)[slot] === heroSlug) return
      void send({ type: "slot", side, kind, index, heroSlug }).then((done) => {
        if (done) owned.current = owned.current.map((own, at) => (at === slot ? heroSlug : own))
      })
    },
    [learn, share],
  )

  /** Dejarlo para después: no vuelve a preguntar por ese mismo recorte. */
  const skip = useCallback((list: Ask[]) => {
    for (const { slot, scan } of list) skipped.current.set(slot, scan)
    setAsks((current) => current.filter((ask) => !list.includes(ask)))
  }, [])

  return { on, phase: memory.error && on ? ("off" as const) : phase, source, asks, tracks, start, stop, setSource, answer, skip }
}

export type LiveDraft = ReturnType<typeof useLiveDraft>
