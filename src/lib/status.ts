import type { TournamentPhase } from "@/app/api/tournament/tournament.types"

export type Tone = "success" | "warning" | "destructive" | "accent" | "secondary"

type Status = { label: string; tone: Tone }

export const PHASE: Record<TournamentPhase, Status> = {
  inscription: { label: "Inscripción", tone: "accent" },
  running: { label: "En curso", tone: "success" },
  finished: { label: "Finalizado", tone: "secondary" },
}

export const PHASES = Object.keys(PHASE) as TournamentPhase[]

/** Estado de un equipo dentro de un torneo. El servidor guarda active, pending o inactive. */
export const TEAM_STATUS: Record<string, Status> = {
  active: { label: "Aceptado", tone: "success" },
  pending: { label: "Pendiente", tone: "warning" },
  inactive: { label: "Rechazado", tone: "destructive" },
}

/** Resultado que subió un equipo. */
export const RESULT_STATUS: Record<"pending" | "approved" | "rejected", Status> = {
  pending: { label: "En revisión", tone: "warning" },
  approved: { label: "Confirmado", tone: "success" },
  rejected: { label: "Rechazado", tone: "destructive" },
}

export const REVIEW: Record<"pending" | "approved" | "rejected", Status> = {
  pending: { label: "En revisión", tone: "warning" },
  approved: { label: "Aprobada", tone: "success" },
  rejected: { label: "Rechazada", tone: "destructive" },
}
