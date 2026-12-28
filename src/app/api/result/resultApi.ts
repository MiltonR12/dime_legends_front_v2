import axios from "@/lib/axios"
import type { ApiResponse } from "../response"
import { uploadFile } from "../upload/uploadApi"
import type { MyMatch, PCreateResult, PReviewResult, TournamentResult } from "./result.types"

export const getMyMatchesApi = async () => {
  const { data } = await axios.get<ApiResponse<MyMatch[]>>("/result/mine")
  return data.data
}

export const getTournamentResultsApi = async (tournamentId: string) => {
  const { data } = await axios.get<ApiResponse<TournamentResult[]>>(`/result/tournament/${tournamentId}`)
  return data.data
}

export const createResultApi = async ({ images, ...payload }: PCreateResult) => {
  const urls = await Promise.all(images.map((image) => uploadFile(image, "result")))
  await axios.post<ApiResponse>("/result", { ...payload, images: urls })
}

export const reviewResultApi = async ({ id, ...payload }: PReviewResult) => {
  await axios.put<ApiResponse>(`/result/${id}/review`, payload)
}
