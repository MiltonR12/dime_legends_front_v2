import type { TournamentPhase } from "../tournament/tournament.types"

export type ResultStatus = "pending" | "approved" | "rejected"

export interface ResultTeam {
  _id: string
  name: string
  image: string | null
}

export interface ResultScore {
  one: number
  two: number
}

/** Lo que alguien subió de un versus. */
interface Report {
  _id: string
  score: ResultScore
  images: string[]
  note: string
  status: ResultStatus
  /** Por qué se rechazó. */
  reason: string
  createdAt: string
}

/** Versus de un equipo donde está la cuenta. */
export interface MyMatch {
  _id: string
  tournament: { _id: string; name: string; phase?: TournamentPhase }
  date: string
  round: number
  group: "A" | "B" | null
  teamOne: ResultTeam | null
  teamTwo: ResultTeam | null
  winner: string | null
  myTeams: string[]
  canReport: boolean
  report: (Report & { team: string }) | null
  rivalReported: boolean
}

/** Resultado que ve quien lleva el torneo. */
export interface TournamentResult extends Report {
  /** null: lo registró quien lleva el torneo. */
  team: ResultTeam | null
  teamOne: ResultTeam | null
  teamTwo: ResultTeam | null
  winner: string
  battle: { _id: string; round: number; group: "A" | "B" | null; date: string; winner: string | null } | null
  createdBy: { firstName: string; lastName: string } | null
}

export interface PCreateResult {
  battle: string
  score: ResultScore
  images: File[]
  note: string
  confirm: boolean
}

export type PReviewResult = { id: string } & ({ status: "approved" } | { status: "rejected"; reason: string })
