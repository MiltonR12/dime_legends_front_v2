import axios from "@/lib/axios"
import type { ApiResponse } from "../response"
import type { DeskEvent, DeskState } from "@/broadcast/types"
import type { GameHistory, GamePreview, MatchRoom, PSaveGame, StaffGame } from "./games.types"

export const openDeskApi = async (id: string) => {
  const { data } = await axios.post<ApiResponse<DeskState>>(`/broadcast/${id}`)
  return data.data
}

export const updateDeskApi = async (id: string, event: DeskEvent) => {
  const { data } = await axios.patch<ApiResponse<DeskState>>(`/broadcast/${id}`, event)
  return data.data
}

/** Moonton puede tardar: estas esperan más que el resto. */
const SLOW = { timeout: 15_000 }

export const getRoomApi = async (id: string) => {
  const { data } = await axios.get<ApiResponse<MatchRoom | null>>(`/broadcast/${id}/room`, { ...SLOW, quiet: true })
  return data.data
}

export const createRoomApi = async (id: string) => {
  const { data } = await axios.post<ApiResponse<MatchRoom>>(`/broadcast/${id}/room`, undefined, SLOW)
  return data.data
}

type PMatch = { matchId: string; swap?: boolean }

/** `quiet`: se pidió sola, así que un fallo no muestra un aviso. */
export const previewGameApi = async (id: string, { quiet = false, ...payload }: PMatch & { auto?: boolean; quiet?: boolean }) => {
  const { data } = await axios.post<ApiResponse<GamePreview>>(`/broadcast/${id}/games/preview`, payload, { ...SLOW, quiet })
  return data.data
}

/** Pone las estadísticas en pantalla sin guardar la partida. Quien la llama avisa si falla. */
export const showGameApi = async (id: string, payload: PMatch) => {
  const { data } = await axios.post<ApiResponse<DeskState>>(`/broadcast/${id}/games/show`, payload, { ...SLOW, quiet: true })
  return data.data
}

export const saveGameApi = async (id: string, payload: PSaveGame) => {
  const { data } = await axios.post<ApiResponse<{ state: DeskState }>>(`/broadcast/${id}/games`, payload, SLOW)
  return data.data.state
}

export const getGamesApi = async (id: string) => {
  const { data } = await axios.get<ApiResponse<StaffGame[]>>(`/broadcast/${id}/games`)
  return data.data
}

export const deleteGameApi = async (id: string, gameId: string) => {
  const { data } = await axios.delete<ApiResponse<DeskState>>(`/broadcast/${id}/games/${gameId}`)
  return data.data
}

export const assignPlayerApi = async (id: string, payload: { teamId: string; name: string; player: string | null }) => {
  const { data } = await axios.put<ApiResponse<DeskState>>(`/broadcast/${id}/players`, payload)
  return data.data
}

export const getHistoryApi = async (id: string) => {
  const { data } = await axios.get<ApiResponse<GameHistory>>(`/broadcast/${id}/history`)
  return data.data
}
