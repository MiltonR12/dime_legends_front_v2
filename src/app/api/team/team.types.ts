import type { TournamentPhase } from "../tournament/tournament.types"

export interface TeamInscription {
  status: "pending" | "active" | "inactive" | string
  /** Grupo de WhatsApp del torneo, si el organizador puso uno. */
  groupUrl?: string | null
  playerIds?: string[]
  tournament: { _id: string; name: string; game?: string; dateStart?: string; phase?: TournamentPhase; image?: string | null }
}

export interface ImportTeam {
  name: string
  captain: string
  phone: string
  players: string[]
}

export interface ImportPreviewTeam extends ImportTeam {
  issue: string | null
}

export interface ImportResult {
  created: string[]
  skipped: { name: string; reason: string }[]
}

export interface TeamMember {
  _id: string
  firstName: string
  lastName: string
}

export interface JoinPreview {
  name: string
  image: string | null
  captain: string
  joined: boolean
}

/** Equipo de la cuenta: lo lleva (owner) o juega en él (member). */
export interface OwnedTeam {
  _id: string
  owner: string
  name: string
  captain: string
  phone: string
  players: string[]
  image: string | null
  relation: "owner" | "member"
  /** Solo llega a quien lleva el equipo. */
  members: TeamMember[]
  inscriptions?: TeamInscription[]
}

export interface PublicTeam {
  _id: string
  name: string
  captain: string
  players: string[]
  image: string | null
  tournaments: {
    _id: string
    name: string
    dateStart: string
    game: string
    phase?: "inscription" | "running" | "finished"
    image: string | null
  }[]
}

export interface Team {
  _id: string
  tournament: string
  name: string
  captain: string
  phone: string
  players: string[]
  image: string | null
  /** Mobile Legends: solo llegan a quien organiza. */
  playerIds?: string[]
  /** Solo llega al inscribirse. */
  groupUrl?: string | null
  voucher: string | null
  status: string
  deleted: boolean
  createdAt: string
  updatedAt: string
}