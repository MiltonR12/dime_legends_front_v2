import type { Rect, SlotKind } from "@/broadcast/boxes"
import type { HeroCard } from "@/broadcast/types"
import type { Sample } from "./memory"

/** Respuesta de un lugar donde todavía no hay personaje. */
export const EMPTY = "_vacio"

const SIZE = 30
/** Margen que se recorta de más, para buscar el mejor encaje moviendo la comparación. */
const EDGE = 2
const FIELD = SIZE + EDGE * 2
/** El ícono puede verse más o menos cerca que en la web. */
const SCALES = [1, 0.88, 0.76]
/** Parecido desde el que se da por seguro, y ventaja que debe sacarle al segundo. */
const SURE = 0.8
const LEAD = 0.05
/** Por debajo no se propone a nadie: en 480 lugares simulados, lo equivocado nunca pasó de 0.67. */
const DOUBT = 0.7
/** Debajo de esta variación el recorte es un fondo liso. */
const FLAT = 9

/** Solo cuenta el círculo del centro: en las esquinas hay marcos, fondos y textos que cambian. */
const MASK = Array.from({ length: SIZE * SIZE }, (_, at) => at).filter((at) => {
  const x = (at % SIZE) + 0.5 - SIZE / 2
  const y = Math.floor(at / SIZE) + 0.5 - SIZE / 2
  return x * x + y * y <= (SIZE / 2) ** 2
})

export type Guess = { slug: string; score: number }
export type Reading = { slug: string; status: "sure" | "doubt" | "unknown"; guesses: Guess[] }
export type Scan = {
  /** Recorte para mostrar en pantalla. */
  thumb: string
  /** Recorte que se guarda al aprender. */
  pixels: Uint8ClampedArray
  flat: boolean
  windows: Float32Array[]
  /** Parecido con las imágenes de la web, sin nada aprendido. */
  known: Guess[]
}
export type Refs = Record<SlotKind, { slug: string; vector: Float32Array }[]>

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("El navegador no abrió un lienzo.")
  context.imageSmoothingQuality = "high"
  return { canvas, context }
}

/** Zona de una imagen, en píxeles, llevada a un cuadrado de `size`. */
function pixelsOf(source: CanvasImageSource, x: number, y: number, w: number, h: number, size: number) {
  const { context } = canvasOf(size, size)
  context.fillStyle = "#101828"
  context.fillRect(0, 0, size, size)
  context.drawImage(source, x, y, w, h, 0, 0, size, size)
  return context.getImageData(0, 0, size, size).data
}

/** Quita el brillo y el contraste de cada color: un ban oscurecido se parece igual a su original. */
function vectorOf(data: Uint8ClampedArray, stride = SIZE, left = 0, top = 0) {
  const out = new Float32Array(MASK.length * 3)
  let total = 0
  for (let channel = 0; channel < 3; channel++) {
    const base = channel * MASK.length
    let mean = 0
    MASK.forEach((at, index) => {
      const value = data[((Math.floor(at / SIZE) + top) * stride + (at % SIZE) + left) * 4 + channel]
      out[base + index] = value
      mean += value
    })
    mean /= MASK.length
    for (let index = base; index < base + MASK.length; index++) {
      out[index] -= mean
      total += out[index] ** 2
    }
  }
  const length = Math.sqrt(total)
  if (length > 0) for (let index = 0; index < out.length; index++) out[index] /= length
  return { vector: out, spread: length / Math.sqrt(out.length) }
}

function dot(a: Float32Array, b: Float32Array) {
  let sum = 0
  for (let index = 0; index < a.length; index++) sum += a[index] * b[index]
  return sum
}

const closest = (windows: Float32Array[], vector: Float32Array) => windows.reduce((best, window) => Math.max(best, dot(window, vector)), -1)

export function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = url
  })
}

/** Imágenes de la web: el ícono para los bans, y además el retrato para los personajes elegidos. */
export async function loadRefs(heroes: HeroCard[]): Promise<Refs> {
  const read = async (slug: string, url: string) => {
    const image = await loadImage(url)
    if (!image) return []
    const side = Math.min(image.naturalWidth, image.naturalHeight)
    return [{ slug, vector: vectorOf(pixelsOf(image, (image.naturalWidth - side) / 2, 0, side, side, SIZE)).vector }]
  }
  const [icons, portraits] = await Promise.all([
    Promise.all(heroes.map((hero) => read(hero.slug, hero.iconUrl))),
    Promise.all(heroes.map((hero) => read(hero.slug, hero.portraitUrl))),
  ])
  if (!icons.flat().length) throw new Error("No se pudieron cargar los íconos de los personajes.")
  return { ban: icons.flat(), pick: [...icons.flat(), ...portraits.flat()] }
}

function windowsOf(source: CanvasImageSource, x: number, y: number, w: number, h: number) {
  const [mx, my] = [(w * EDGE) / SIZE, (h * EDGE) / SIZE]
  const field = pixelsOf(source, x - mx, y - my, w + mx * 2, h + my * 2, FIELD)
  const windows: Float32Array[] = []
  for (let top = 0; top <= EDGE * 2; top++) for (let left = 0; left <= EDGE * 2; left++) windows.push(vectorOf(field, FIELD, left, top).vector)
  return windows
}

/** Lee un lugar de la captura y lo compara con las imágenes de la web. */
function scanSlot(image: HTMLImageElement, rect: Rect, refs: Refs[SlotKind]): Scan {
  const [w, h] = [rect.w * image.naturalWidth, rect.h * image.naturalHeight]
  const [x, y] = [rect.x * image.naturalWidth, rect.y * image.naturalHeight]
  const side = Math.min(w, h)
  const near = SCALES.flatMap((scale) => {
    const part = side * scale
    return windowsOf(image, x + (w - part) / 2, y + (h - part) / 2, part, part)
  })
  const best = new Map<string, number>()
  for (const { slug, vector } of refs) best.set(slug, Math.max(best.get(slug) ?? -1, closest(near, vector)))

  const thumb = canvasOf(Math.max(1, Math.round((w / h) * 96)), 96)
  thumb.context.drawImage(image, x, y, w, h, 0, 0, thumb.canvas.width, 96)
  const pixels = pixelsOf(image, x, y, w, h, SIZE)
  return {
    thumb: thumb.canvas.toDataURL("image/jpeg", 0.85),
    pixels,
    flat: vectorOf(pixels).spread < FLAT,
    windows: windowsOf(image, x, y, w, h),
    known: [...best].map(([slug, score]) => ({ slug, score })).sort((a, b) => b.score - a.score),
  }
}

/** Lee los lugares de a uno y suelta el hilo entre ellos, para que la pantalla siga respondiendo. */
export async function scanShot(image: HTMLImageElement, cells: Rect[], kinds: SlotKind[], refs: Refs, signal: AbortSignal): Promise<Scan[] | null> {
  const scans: Scan[] = []
  for (const [index, rect] of cells.entries()) {
    await new Promise((resolve) => setTimeout(resolve))
    if (signal.aborted) return null
    scans.push(scanSlot(image, rect, refs[kinds[index]]))
  }
  return scans
}

const sampleVectors = new WeakMap<Sample, Float32Array>()
const scored = new WeakMap<Scan, WeakMap<Sample, number>>()

/** Cada par se calcula una sola vez: al aprender algo nuevo solo se compara lo nuevo. */
function similarity(scan: Scan, sample: Sample) {
  const scores = scored.get(scan) ?? new WeakMap<Sample, number>()
  scored.set(scan, scores)
  const done = scores.get(sample)
  if (done !== undefined) return done
  const vector = sampleVectors.get(sample) ?? vectorOf(sample.pixels).vector
  sampleVectors.set(sample, vector)
  const score = closest(scan.windows, vector)
  scores.set(sample, score)
  return score
}

/** Decide quién está en el lugar con las imágenes de la web y los recortes aprendidos que reciba. */
export function judge(scan: Scan, samples: Sample[]): Reading {
  if (scan.flat) return { slug: EMPTY, status: "sure", guesses: [] }
  const best = new Map(scan.known.map(({ slug, score }) => [slug, score]))
  for (const sample of samples) best.set(sample.slug, Math.max(best.get(sample.slug) ?? -1, similarity(scan, sample)))
  const guesses = [...best].map(([slug, score]) => ({ slug, score })).sort((a, b) => b.score - a.score).slice(0, 3)
  const [first, second] = guesses
  if (!first || first.score < DOUBT) return { slug: first?.slug ?? EMPTY, status: "unknown", guesses }
  const sure = first.score >= SURE && first.score - (second?.score ?? 0) >= LEAD
  return { slug: first.slug, status: sure ? "sure" : "doubt", guesses }
}
