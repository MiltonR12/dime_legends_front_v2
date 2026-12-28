import type { Atlas, Found } from "./skinMatch"

/** Se arma con scripts/build-skins.mjs. */
const SKINS = "/heroes/skins-v1"

/** Compara una cara con todas las skins. Devuelve null si se canceló antes de empezar. */
export type FindSkin = (face: Uint8ClampedArray, signal: AbortSignal) => Promise<Found[] | null>

type Job = { face: Uint8ClampedArray; signal: AbortSignal; resolve: (found: Found[] | null) => void; reject: (error: Error) => void }

/** El mejor parecido de cada personaje entre lo que encontró cada ayudante. */
function mergeFound(parts: Found[][]): Found[] {
  const best = new Map<string, number>()
  for (const { slug, score } of parts.flat()) best.set(slug, Math.max(best.get(slug) ?? -1, score))
  return [...best].map(([slug, score]) => ({ slug, score })).sort((a, b) => b.score - a.score)
}

/** Un ayudante en segundo plano con su parte de las skins. Atiende de a una cara. */
function openHelper(atlas: Atlas) {
  const worker = new Worker(new URL("./skins.worker.ts", import.meta.url), { type: "module" })
  const queue: Job[] = []
  let current: Job | null = null

  function next() {
    current = null
    for (let job = queue.shift(); job; job = queue.shift()) {
      if (job.signal.aborted) {
        job.resolve(null)
        continue
      }
      current = job
      worker.postMessage({ face: job.face })
      return
    }
  }

  worker.onmessage = ({ data }: MessageEvent<Found[]>) => {
    current?.resolve(data)
    next()
  }
  worker.onerror = () => {
    current?.reject(new Error("No se pudieron comparar las skins."))
    next()
  }
  worker.postMessage({ atlas }, [atlas.data.buffer])

  return {
    find: (face: Uint8ClampedArray, signal: AbortSignal) =>
      new Promise<Found[] | null>((resolve, reject) => {
        queue.push({ face, signal, resolve, reject })
        if (!current) next()
      }),
    close: () => {
      worker.terminate()
      for (const job of [current, ...queue.splice(0)]) job?.resolve(null)
      current = null
    },
  }
}

/** Reparte las skins entre varios ayudantes: la comparación es pesada y trabaría la pantalla. */
export async function openSkins(image: HTMLImageElement | null, read: (image: HTMLImageElement) => ImageData): Promise<{ find: FindSkin; close: () => void }> {
  const response = await fetch(`${SKINS}/skins.json`)
  if (!image || !response.ok) throw new Error("No se pudieron cargar las skins de los personajes.")
  const { tile, columns, slugs }: { tile: number; columns: number; slugs: string[] } = await response.json()
  const { data, width } = read(image)

  // Deja núcleos libres: puede haber una transmisión corriendo en la misma computadora.
  const amount = Math.min(3, Math.max(1, Math.floor((navigator.hardwareConcurrency || 2) / 2)))
  const rows = Math.ceil(slugs.length / columns)
  const rowBytes = tile * width * 4
  const team = Array.from({ length: amount }, (_, part) => {
    const [from, to] = [part, part + 1].map((edge) => Math.floor((rows * edge) / amount))
    return openHelper({ data: data.slice(from * rowBytes, to * rowBytes), width, tile, columns, slugs: slugs.slice(from * columns, to * columns) })
  })

  return {
    find: async (face, signal) => {
      const parts = await Promise.all(team.map((helper) => helper.find(face, signal)))
      const found = parts.flatMap((part) => (part ? [part] : []))
      return found.length === team.length ? mergeFound(found) : null
    },
    close: () => team.forEach((helper) => helper.close()),
  }
}

/** Los íconos de línea que ocupan el lugar de quien todavía no elige, en fila. */
export const lanesUrl = `${SKINS}/lineas.png`
/** El ícono pequeño del rol, en el orden de `LANES`, tomado de dos partidas. */
export const rolesUrl = `${SKINS}/roles.png`
/** Los bans sin personaje, con la marca de prohibido: "?" y candado de cada equipo, en fila. */
export const bansUrl = `${SKINS}/bans.png`
export const skinsUrl = `${SKINS}/skins.webp`
