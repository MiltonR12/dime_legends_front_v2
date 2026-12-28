import { buildBank, findFace, type Atlas, type SkinBank } from "./skinMatch"

let bank: SkinBank | null = null

self.onmessage = ({ data }: MessageEvent<{ atlas: Atlas } | { face: Uint8ClampedArray }>) => {
  if ("atlas" in data) bank = buildBank(data.atlas)
  else if (bank) self.postMessage(findFace(bank, data.face))
}
