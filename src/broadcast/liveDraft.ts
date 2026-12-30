import { EMPTY, sameFace, type Reading, type Scan } from "@/ia/reader"
import { SLOTS } from "./boxes"
import type { DeskEvent, DeskState } from "./types"

/** Los veinte lugares en el orden de `SLOTS`. */
export type Board = (string | null)[]

/** Lecturas iguales seguidas para escribir: mientras eligen, el juego muestra a quien están mirando. */
const STEADY = 2
/** Lecturas seguidas sin reconocer al mismo personaje antes de preguntar. */
const ASK = 3
/** Lugares que no coinciden con la mesa para pensar que empezó otro draft. */
const OTHER = 4

/** Lo leído en un lugar y cuántas veces seguidas salió igual. */
export type Track = { scan: Scan; reading: Reading; times: number }

export const boardOf = ({ bans, teams }: DeskState): Board =>
  SLOTS.map(({ side, kind, index }) => (kind === "ban" ? bans[side][index] : teams[side].players[index]?.heroSlug) ?? null)

/**
 * Si la imagen es la selección de personajes, mirando solo los bans. En capturas reales de draft se
 * reconocieron 7 o más de los 10; en la partida, la pantalla de carga y el escritorio, ninguno.
 */
export function isDraft(bans: Scan[], readings: Reading[]) {
  const known = bans.filter(({ marked, flat }, at) => marked || (!flat && readings[at].status === "sure")).length
  const strange = readings.filter(({ status }) => status === "unknown").length
  return known >= 3 && known > strange
}

export const trackSlots = (before: Track[] | null, scans: Scan[], readings: Reading[]): Track[] =>
  scans.map((scan, slot) => {
    const reading = readings[slot]
    const last = before?.[slot]
    const sure = reading.status === "sure"
    const same = !!last && (last.reading.status === "sure") === sure && (sure ? last.reading.slug === reading.slug : sameFace(last.scan, scan))
    return { scan, reading, times: same ? last.times + 1 : 1 }
  })

/** Un héroe va una sola vez, salvo en los bans: los dos equipos pueden vetar al mismo. */
const clashes = (a: number, b: number) => a !== b && !(Math.min(a, b) < 5 && Math.max(a, b) >= 5 && Math.max(a, b) < 10)

const steady = ({ reading, times }: Track) => reading.status === "sure" && times >= STEADY

/**
 * El juego muestra otro draft: juntarlo con el de la mesa mezclaría dos partidas. Un cambio entre jugadores
 * no cuenta: solo mueve a los que ya estaban.
 */
export const isOther = (board: Board, tracks: Track[]) =>
  tracks.filter((track, slot) => board[slot] !== null && steady(track) && !board.includes(track.reading.slug)).length >= OTHER

/**
 * La mesa con lo recién leído, o la misma si no hay nada que cambiar. `owned` es lo que escribió la detección:
 * lo que puso o quitó una persona no se toca, y un lugar vacío nunca borra a nadie.
 */
export function mergeBoard(board: Board, owned: Board, tracks: Track[]): Board {
  const next = board.map((now, slot) => {
    const { slug } = tracks[slot].reading
    if (!steady(tracks[slot]) || slug === EMPTY) return now
    return (now === null ? owned[slot] !== slug : owned[slot] === now) ? slug : now
  })
  // Un cambio que repetiría a alguien espera a que se lea también el otro lugar.
  for (;;) {
    const clash = next.findIndex((slug, slot) => slug !== board[slot] && next.some((other, at) => clashes(slot, at) && other === slug))
    if (clash < 0) return next
    next[clash] = board[clash]
  }
}

/** Lugares sin reconocer por los que toca preguntar. */
export const doubtsOf = (board: Board, owned: Board, tracks: Track[]): number[] =>
  tracks.flatMap(({ scan, reading, times }, slot) =>
    reading.status !== "sure" && !scan.flat && times >= ASK && (board[slot] === null || board[slot] === owned[slot]) ? [slot] : [],
  )

export function boardEvent(board: Board): Extract<DeskEvent, { type: "detected" }> {
  const [blueBans, redBans, bluePicks, redPicks] = [0, 5, 10, 15].map((from) => board.slice(from, from + 5))
  return { type: "detected", bans: { blue: blueBans, red: redBans }, picks: { blue: bluePicks, red: redPicks } }
}
