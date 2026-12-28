import type { Found } from "./skinMatch"

/** Se arma con scripts/build-skins.mjs. */
const SKINS = "/heroes/skins-v1"

/** Compara una cara con todas las skins. Devuelve null si se canceló antes de empezar. */
export type FindSkin = (face: Uint8ClampedArray, signal: AbortSignal) => Promise<Found[] | null>

type Job = { id: number; face: Uint8ClampedArray; signal: AbortSignal; resolve: (found: Found[] | null) => void; reject: (error: Error) => void }

/** Abre los ayudantes en segundo plano: la comparación es pesada y trabaría la pantalla. */
export async function openSkins(image: HTMLImageElement | null, read: (image: HTMLImageElement) => ImageData): Promise<{ find: FindSkin; close: () => void }> {
  const response = await fetch(`${SKINS}/skins.json`)
  if (!image || !response.ok) throw new Error("No se pudieron cargar las skins de los personajes.")
  const { tile, columns, slugs }: { tile: number; columns: number; slugs: string[] } = await response.json()
  const { data, width } = read(image)

  const queue: Job[] = []
  let ids = 0
  // Deja núcleos libres: puede haber una transmisión corriendo en la misma computadora.
  const amount = Math.min(3, Math.max(1, Math.floor((navigator.hardwareConcurrency || 2) / 2)))
  const team = Array.from({ length: amount }, () => ({ worker: new Worker(new URL("./skins.worker.ts", import.meta.url), { type: "module" }), job: null as Job | null }))

  function next(member: (typeof team)[number]) {
    member.job = null
    for (let job = queue.shift(); job; job = queue.shift()) {
      if (job.signal.aborted) {
        job.resolve(null)
        continue
      }
      member.job = job
      member.worker.postMessage({ id: job.id, face: job.face })
      return
    }
  }

  for (const member of team) {
    member.worker.onmessage = ({ data: answer }: MessageEvent<{ id: number; found: Found[] }>) => {
      member.job?.resolve(answer.found)
      next(member)
    }
    member.worker.onerror = () => {
      member.job?.reject(new Error("No se pudieron comparar las skins."))
      next(member)
    }
    member.worker.postMessage({ atlas: { data, width, tile, columns, slugs } })
  }

  return {
    find: (face, signal) =>
      new Promise((resolve, reject) => {
        queue.push({ id: ids++, face, signal, resolve, reject })
        const free = team.find(({ job }) => !job)
        if (free) next(free)
      }),
    close: () => {
      team.forEach(({ worker, job }) => {
        worker.terminate()
        job?.resolve(null)
      })
      queue.splice(0).forEach(({ resolve }) => resolve(null))
    },
  }
}

/** Los íconos de línea que ocupan el lugar de quien todavía no elige, en fila. */
export const lanesUrl = `${SKINS}/lineas.png`
export const skinsUrl = `${SKINS}/skins.webp`
