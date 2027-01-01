import type { Puesto, Rango, Rol } from "@/lib/agentes"

export type AgentStatus = "looking" | "placed" | "withdrawn"
export type RequestKind = "invite" | "application"
export type RequestStatus = "pending" | "accepted" | "declined" | "cancelled"

export interface AgentTeam {
  _id: string
  name: string
  image: string | null
  captain: string
  players: number
  /** Solo llega cuando ya te aceptaron. */
  phone?: string
}

export interface PublicAgent {
  _id: string
  name: string
  role: Rol
  secondaryRole: Rol | null
  rank: Rango
  note: string
  status: AgentStatus
  createdAt: string
}

export interface TeamPost {
  _id: string
  team: AgentTeam
  roles: Puesto[]
  note: string
}

export interface MyRequest {
  _id: string
  kind: RequestKind
  status: RequestStatus
  team: AgentTeam | null
  phone: string
  createdAt: string
}

export interface MyCard {
  _id: string
  role: Rol
  secondaryRole: Rol | null
  rank: Rango
  playerId: string
  note: string
  status: AgentStatus
  team: AgentTeam | null
  requests: MyRequest[]
}

export interface AgentBoard {
  total: number
  counts: Record<Rol, number>
  posts: TeamPost[]
  open: boolean
  me: MyCard | null
}

export interface TeamRequest {
  _id: string
  kind: RequestKind
  status: RequestStatus
  agent: PublicAgent | null
  phone: string
  playerId: string
  createdAt: string
}

export interface CaptainView {
  open: boolean
  team: AgentTeam
  post: { _id: string; roles: Puesto[]; note: string; open: boolean } | null
  agents: PublicAgent[]
  requests: TeamRequest[]
}

export interface OrganizerAgent extends PublicAgent {
  playerId: string
  phone: string
  team: { _id: string; name: string } | null
}

export interface OrganizerView {
  open: boolean
  maxPlayers: number | null
  agents: OrganizerAgent[]
  posts: { _id: string; roles: Puesto[]; team: AgentTeam }[]
  teams: { _id: string; name: string; players: number }[]
}

export interface PAgentCard {
  role: Rol
  secondaryRole?: Rol | null
  rank: Rango
  playerId: string
  note?: string
}

export interface Notice {
  _id: string
  text: string
  status: RequestStatus
  kind: RequestKind
  side: "captain" | "player"
  tournament: { _id: string; name: string } | null
  team: { _id: string; name: string } | null
  updatedAt: string
}
