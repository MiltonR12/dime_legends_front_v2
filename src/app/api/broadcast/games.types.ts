import type { DeskRow, Side } from "@/broadcast/types"

type Pair = { blue: number; red: number }
type TeamCopy = { id: string; name: string; image: string }

/** Jugador leído del juego. `player` es el inscrito que le corresponde, si se sabe. */
export type PreviewPlayer = Omit<DeskRow, "heroSlug"> & {
  heroSlug: string | null
  hidden: boolean
  player: string | null
}

export type GamePreview = {
  matchId: string
  swap: boolean
  /** Falso: hay que elegir a mano de qué lado jugó cada equipo. */
  sure: boolean
  winner: Side
  durationSec: number
  kills: Pair
  players: PreviewPlayer[]
  rosters: Record<Side, { players: string[] }>
}

export type PSaveGame = {
  matchId?: string
  swap?: boolean
  assignments?: { side: Side; name: string; player: string }[]
  score?: Pair
}

type BaseGame = {
  id: string
  number: number
  battleId: string | null
  playedAt: string
  durationSec: number
  winner: Side
  source: "moonton" | "manual"
  blue: TeamCopy
  red: TeamCopy
  kills: Pair
  bans: { blue: string[]; red: string[] }
}

export type PublicGame = BaseGame & { players: DeskRow[] }

export type StaffGame = BaseGame & {
  matchId: string | null
  players: (DeskRow & { gameName: string; hidden: boolean; registered: boolean })[]
}

export type PlayerTotals = {
  player: string
  team: TeamCopy
  games: number
  wins: number
  kills: number
  deaths: number
  assists: number
  gold: number
  mvps: number
  kda: number
}

export type HeroTotals = { slug: string; picks: number; wins: number; bans: number }

export type GameHistory = { games: PublicGame[]; players: PlayerTotals[]; heroes: HeroTotals[] }

/** create: falta abrirla en el juego. room: esperando jugadores. unknown: Mobile Legends no responde. */
export type RoomStatus = "create" | "room" | "battle" | "result" | "closed" | "unknown"

/** Sala de la herramienta oficial para el cruce que está en la mesa. */
export type MatchRoom = {
  id: string
  name: string
  status: RoomStatus
  url: string | null
  /** Alguien quitó su resultado de la pantalla: no vuelve a salir solo. */
  dismissed?: boolean
}
