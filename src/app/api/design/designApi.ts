import axios from "@/lib/axios"
import type { Look } from "@/broadcast/types"
import type { ApiResponse } from "../response"

export type DesignStatus = "private" | "pending" | "approved" | "rejected"

export type TDesign = {
  _id: string
  name: string
  look: Look
  author: string
  mine: boolean
  status: DesignStatus
  /** Por qué se rechazó. Solo lo recibe su autor. */
  reason: string
  uses: number
  updatedAt: string
}

export type PDesign = { name: string; look: Look }

export const getDesignsApi = async () => {
  const { data } = await axios.get<ApiResponse<TDesign[]>>("/design")
  return data.data
}

export const getPendingDesignsApi = async () => {
  const { data } = await axios.get<ApiResponse<TDesign[]>>("/design/review")
  return data.data
}

export const createDesignApi = async (payload: PDesign) => {
  const { data } = await axios.post<ApiResponse<TDesign>>("/design", payload)
  return data.data
}

export const updateDesignApi = async (id: string, payload: PDesign) => {
  const { data } = await axios.put<ApiResponse<TDesign>>(`/design/${id}`, payload)
  return data.data
}

export const publishDesignApi = async (id: string) => {
  await axios.post(`/design/${id}/publish`)
}

export const withdrawDesignApi = async (id: string) => {
  await axios.post(`/design/${id}/withdraw`)
}

export const reviewDesignApi = async (id: string, payload: { approve: boolean; reason?: string; updatedAt: string }) => {
  await axios.post(`/design/${id}/review`, payload)
}

export const deleteDesignApi = async (id: string) => {
  await axios.delete(`/design/${id}`)
}
