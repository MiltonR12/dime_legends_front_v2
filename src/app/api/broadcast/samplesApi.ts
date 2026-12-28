import axios from "@/lib/axios"
import type { Sample } from "@/ia/memory"
import type { ApiResponse } from "../response"

type SentSample = Omit<Sample, "id" | "pixels"> & { pixels: string }

/** Recorte enseñado desde otra computadora. `mine`: lo enseñó esta misma cuenta. */
export type SharedSample = Sample & { mine: boolean }

// Se guarda sin la transparencia, que siempre es la misma: ocupa un cuarto menos.
function pack(pixels: Uint8ClampedArray) {
  let text = ""
  for (let at = 0; at < pixels.length; at += 4) text += String.fromCharCode(pixels[at], pixels[at + 1], pixels[at + 2])
  return btoa(text)
}

function unpack(text: string) {
  const bytes = atob(text)
  const pixels = new Uint8ClampedArray((bytes.length / 3) * 4).fill(255)
  for (let at = 0; at < bytes.length; at++) pixels[Math.floor(at / 3) * 4 + (at % 3)] = bytes.charCodeAt(at)
  return pixels
}

export const getSamplesApi = async (): Promise<SharedSample[]> => {
  const { data } = await axios.get<ApiResponse<(SentSample & { mine: boolean })[]>>("/broadcast/samples", { quiet: true, timeout: 15_000 })
  return data.data.map((sample) => ({ ...sample, id: `${sample.shot}:${sample.slot}`, pixels: unpack(sample.pixels) }))
}

export const saveSamplesApi = async (samples: Sample[]) => {
  await axios.post<ApiResponse>(
    "/broadcast/samples",
    { samples: samples.map(({ shot, slot, kind, slug, crop, pixels }) => ({ shot, slot, kind, slug, crop, pixels: pack(pixels) })) },
    { quiet: true }
  )
}

export const clearSamplesApi = async () => {
  await axios.delete<ApiResponse>("/broadcast/samples", { quiet: true })
}
