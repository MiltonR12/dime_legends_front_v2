import axios from "@/lib/axios"
import type { ApiResponse } from "../response"
import type { AgentBoard, CaptainView, Notice, OrganizerView, PAgentCard } from "./agent.types"
import type { Puesto } from "@/lib/agentes"

const base = (tournament: string) => `/agentes/torneo/${tournament}`

export const getBoardApi = async (tournament: string) => {
  const { data } = await axios.get<ApiResponse<AgentBoard>>(base(tournament), { quiet: true })
  return data.data
}

export const saveCardApi = async ({ tournament, ...card }: PAgentCard & { tournament: string }) => {
  const { data } = await axios.put<ApiResponse>(`${base(tournament)}/ficha`, card)
  return data.message
}

export const withdrawCardApi = async (tournament: string) => {
  const { data } = await axios.delete<ApiResponse>(`${base(tournament)}/ficha`)
  return data.message
}

export const applyApi = async ({ tournament, team }: { tournament: string; team: string }) => {
  await axios.post<ApiResponse>(`${base(tournament)}/postular/${team}`)
}

export const getCaptainViewApi = async (tournament: string, team: string) => {
  const { data } = await axios.get<ApiResponse<CaptainView>>(`${base(tournament)}/equipo/${team}`)
  return data.data
}

export const saveTeamSearchApi = async ({ tournament, team, roles, note }: { tournament: string; team: string; roles: Puesto[]; note?: string }) => {
  const { data } = await axios.put<ApiResponse>(`${base(tournament)}/equipo/${team}`, { roles, note })
  return data.message
}

export const inviteApi = async ({ tournament, team, agent }: { tournament: string; team: string; agent: string }) => {
  await axios.post<ApiResponse>(`${base(tournament)}/equipo/${team}/invitar/${agent}`)
}

export const acceptRequestApi = async (id: string) => {
  const { data } = await axios.post<ApiResponse>(`/agentes/solicitud/${id}/aceptar`)
  return data.message
}

export const declineRequestApi = async (id: string) => {
  const { data } = await axios.post<ApiResponse>(`/agentes/solicitud/${id}/rechazar`)
  return data.message
}

export const getOrganizerViewApi = async (tournament: string) => {
  const { data } = await axios.get<ApiResponse<OrganizerView>>(`${base(tournament)}/organizar`)
  return data.data
}

export const createMixedTeamApi = async ({ tournament, name, agents }: { tournament: string; name: string; agents: string[] }) => {
  await axios.post<ApiResponse>(`${base(tournament)}/organizar/equipo`, { name, agents })
}

export const assignAgentApi = async ({ tournament, agent, team }: { tournament: string; agent: string; team: string }) => {
  const { data } = await axios.post<ApiResponse>(`${base(tournament)}/organizar/asignar`, { agent, team })
  return data.message
}

export const getNoticesApi = async () => {
  const { data } = await axios.get<ApiResponse<Notice[]>>("/agentes/avisos", { quiet: true })
  return data.data
}

export const markNoticesSeenApi = async () => {
  await axios.post<ApiResponse>("/agentes/avisos/visto", undefined, { quiet: true })
}
