import type { Rect, SlotKind } from "@/broadcast/boxes"
import { LANES, type HeroCard, type Lane, type Side } from "@/broadcast/types"
import type { Sample } from "./memory"
import { FACE } from "./skinMatch"
import { bansUrl, lanesUrl, openSkins, rolesUrl, skinsUrl, type FindSkin } from "./skins"

/** Respuesta de un lugar donde todavía no hay personaje. */
export const EMPTY = "_vacio"

const SIZE = 30
/** Margen que se recorta de más, para buscar el mejor encaje moviendo la comparación. */
const EDGE = 2
/** Los bans no caen justo en el mismo punto en todos los celulares: su marca de vacío se busca un poco más lejos. */
const BAN_EDGE = 4
/** El ícono puede verse más o menos cerca que en la web. */
const SCALES = [1, 0.88, 0.76]
/** Parecido desde el que se da por seguro, y ventaja que debe sacarle al segundo. */
const SURE = 0.8
const LEAD = 0.05
/** Por debajo no se propone a nadie: en 480 lugares simulados, lo equivocado nunca pasó de 0.67. */
const DOUBT = 0.7
/**
 * En los picks manda la ventaja, no el parecido: en capturas reales, los aciertos le sacaron 0.07 o más al
 * segundo y los que no estaban entre las skins quedaron empatados, aunque llegaran a 0.90.
 */
const PICK = { sure: 0.75, sureLead: 0.1, doubt: 0.72, doubtLead: 0.06 }
/** La cara del pick, medida en altos del cuadro: el centro, sin bandera, rol ni nombre. */
const CLOSE = { side: 0.55, top: 0.08 }
/** El equipo rojo tiene la cara más cerca del borde de la pantalla. Medido en altos del cuadro, desde el centro. */
const SHIFT: Record<Side, number> = { blue: 0, red: 0.275 }
/** Recorte que se aprende de un pick: un poco más amplio que la cara. */
const WIDE = { side: 0.8, top: 0.05 }
/** Dónde va el ícono del rol: grande mientras no hay personaje, y después pequeño bajo la bandera. Medido en altos del cuadro. */
const ROLE_SPOTS = [
  { left: 0.128, top: 0.39, side: 0.295 },
  { left: 0.462, top: 0.145, side: 0.61 },
]
const ROLE_EDGE = 4
/** Ahí también puede salir el logo de un escuadrón: por debajo de esto no se dice ningún rol. */
const ROLE = 0.65
/** Debajo de esta variación no hay personaje. El ban perdido, con un "?", llega a 11; uno oscurecido puede bajar de 18. */
const FLAT: Record<SlotKind, number> = { ban: 13, pick: 9 }

/** Solo cuenta el círculo del centro: en las esquinas hay marcos, fondos y textos que cambian. */
const MASK = Array.from({ length: SIZE * SIZE }, (_, at) => at).filter((at) => {
  const x = (at % SIZE) + 0.5 - SIZE / 2
  const y = Math.floor(at / SIZE) + 0.5 - SIZE / 2
  return x * x + y * y <= (SIZE / 2) ** 2
})

/**
 * Parecido con una marca desde el que el lugar se da por vacío. En los bans, los vacíos dieron 0.96 o más y
 * los personajes, aun muy oscurecidos, 0.83 o menos.
 */
const MARK: Record<SlotKind, number> = { ban: 0.9, pick: 0.8 }
/** El juego inclina algunos dibujos: si de frente queda la duda, se prueba también así. En grados. */
const TILTS = [-20, 20]
/** Parecido desde el que dos recortes son la misma cara: entre una captura y otra solo cambia el ruido. */
const SAME = 0.985
const REMEMBERED = 200
/** Parecido desde el que un lugar sigue igual entre dos lecturas seguidas. */
const STILL = 0.95

type Slot = { kind: SlotKind; side: Side }
export type Guess = { slug: string; score: number }
export type Reading = { slug: string; status: "sure" | "doubt" | "unknown"; guesses: Guess[]; lane: Lane | null }
export type Scan = {
  kind: SlotKind
  /** Recorte para mostrar en pantalla. */
  thumb: string
  /** Recorte que se guarda al aprender. */
  pixels: Uint8ClampedArray
  flat: boolean
  /** Se vio la marca con la que el juego dibuja un lugar vacío: solo existe en la pantalla del draft. */
  marked: boolean
  windows: Float32Array[]
  /** Parecido con las imágenes de la web, sin nada aprendido. */
  known: Guess[]
  /** Rol que muestra el juego junto al jugador. El del equipo rival no se ve. */
  lane: Lane | null
}
export type Refs = { roles: { lane: Lane; vector: Float32Array }[]; icons: { slug: string; vector: Float32Array }[]; marks: Record<SlotKind, Float32Array[]>; find: FindSkin; close: () => void; seen: { face: Float32Array; known: Guess[] }[] }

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
function pixelsOf(source: CanvasImageSource, x: number, y: number, w: number, h: number, size: number, tilt = 0) {
  const { context } = canvasOf(size, size)
  context.fillStyle = "#101828"
  context.fillRect(0, 0, size, size)
  if (tilt) {
    // Se dibuja con margen, para que al girar no queden esquinas vacías.
    context.translate(size / 2, size / 2)
    context.rotate((tilt * Math.PI) / 180)
    context.drawImage(source, x - w / 2, y - h / 2, w * 2, h * 2, -size, -size, size * 2, size * 2)
  } else context.drawImage(source, x, y, w, h, 0, 0, size, size)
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

/** Si dos lecturas del mismo lugar muestran la misma cara, aunque la imagen haya temblado un poco. */
export const sameFace = (a: Scan, b: Scan) => a.flat === b.flat && closest(a.windows, b.windows[b.windows.length >> 1]) >= STILL

export function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = url
  })
}

/** Íconos para los bans y skins para los personajes elegidos. */
export async function loadRefs(heroes: HeroCard[]): Promise<Refs> {
  const [icons, skins, lanes, bans, roles] = await Promise.all([
    Promise.all(
      heroes.map(async ({ slug, iconUrl }) => {
        const image = await loadImage(iconUrl)
        if (!image) return []
        const side = Math.min(image.naturalWidth, image.naturalHeight)
        return [{ slug, vector: vectorOf(pixelsOf(image, (image.naturalWidth - side) / 2, 0, side, side, SIZE)).vector }]
      }),
    ),
    loadImage(skinsUrl),
    loadImage(lanesUrl),
    loadImage(bansUrl),
    loadImage(rolesUrl),
  ])
  if (!icons.flat().length) throw new Error("No se pudieron cargar los íconos de los personajes.")
  const { find, close } = await openSkins(skins, (image) => {
    const { context } = canvasOf(image.naturalWidth, image.naturalHeight)
    context.drawImage(image, 0, 0)
    return context.getImageData(0, 0, image.naturalWidth, image.naturalHeight)
  })
  const marksOf = (strip: HTMLImageElement | null) =>
    strip ? Array.from({ length: Math.floor(strip.naturalWidth / SIZE) }, (_, at) => vectorOf(pixelsOf(strip, at * SIZE, 0, SIZE, SIZE, SIZE)).vector) : []
  return { icons: icons.flat(), marks: { ban: marksOf(bans), pick: marksOf(lanes) }, roles: marksOf(roles).map((vector, at) => ({ lane: LANES[at % LANES.length], vector })), find, close, seen: [] }
}

/** Variación del recorte sin contar un degradado parejo: así se ve el fondo de un lugar vacío. */
function textureOf(data: Uint8ClampedArray) {
  const half = (SIZE - 1) / 2
  let total = 0
  for (let channel = 0; channel < 3; channel++) {
    let [mean, slopeX, slopeY, squares] = [0, 0, 0, 0]
    for (const at of MASK) {
      const value = data[at * 4 + channel]
      const [x, y] = [(at % SIZE) - half, Math.floor(at / SIZE) - half]
      mean += value
      slopeX += value * x
      slopeY += value * y
      squares += x * x
    }
    mean /= MASK.length
    slopeX /= squares
    slopeY /= squares
    for (const at of MASK) total += (data[at * 4 + channel] - mean - slopeX * ((at % SIZE) - half) - slopeY * (Math.floor(at / SIZE) - half)) ** 2
  }
  return Math.sqrt(total / (MASK.length * 3))
}

/** La silueta roja de quien está por elegir: casi todo lo que cambia es el rojo. Una cara cambia en los tres colores. */
function isShade(data: Uint8ClampedArray) {
  const [red, green, blue] = [0, 1, 2].map((channel) => {
    const values = MASK.map((at) => data[at * 4 + channel])
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    return { mean, spread: Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length) }
  })
  return red.mean > 2 * Math.max(green.mean, blue.mean) && Math.max(green.spread, blue.spread) < 14 && red.spread > 2 * Math.max(green.spread, blue.spread)
}

/** Si el primero le saca suficiente ventaja al segundo. */
const isClear = ([first, second]: Guess[]) => !!first && first.score >= PICK.sure && first.score - (second?.score ?? 0) >= PICK.sureLead

function faceVector(data: Uint8ClampedArray) {
  const out = new Float32Array(FACE * FACE * 3)
  let total = 0
  for (let channel = 0; channel < 3; channel++) {
    let mean = 0
    for (let at = 0; at < FACE * FACE; at++) mean += data[at * 4 + channel] / (FACE * FACE)
    for (let at = 0; at < FACE * FACE; at++) {
      const value = data[at * 4 + channel] - mean
      out[at * 3 + channel] = value
      total += value * value
    }
  }
  const length = Math.sqrt(total) || 1
  return out.map((value) => value / length)
}

/** Quien ya eligió se ve igual en las capturas siguientes: se recuerda la respuesta en vez de buscarla otra vez. */
async function recallPick(image: HTMLImageElement, area: readonly [number, number, number, number], { find, seen }: Refs, signal: AbortSignal) {
  const face = faceVector(pixelsOf(image, ...area, FACE))
  const before = seen.find((item) => dot(item.face, face) >= SAME)
  if (before) return before.known
  const known = await findPick(image, area, find, signal)
  if (known) {
    seen.push({ face, known })
    if (seen.length > REMEMBERED) seen.shift()
  }
  return known
}

/** Busca la cara de frente y, solo si no queda claro, también inclinada. */
async function findPick(image: HTMLImageElement, [x, y, w, h]: readonly [number, number, number, number], find: FindSkin, signal: AbortSignal): Promise<Guess[] | null> {
  const straight = await find(pixelsOf(image, x, y, w, h, FACE), signal)
  if (!straight || isClear(straight)) return straight
  const best = new Map(straight.map(({ slug, score }) => [slug, score]))
  for (const found of await Promise.all(TILTS.map((tilt) => find(pixelsOf(image, x, y, w, h, FACE, tilt), signal)))) {
    if (!found) return null
    for (const { slug, score } of found) best.set(slug, Math.max(best.get(slug) ?? -1, score))
  }
  return [...best].map(([slug, score]) => ({ slug, score })).sort((a, b) => b.score - a.score)
}

function windowsOf(source: CanvasImageSource, x: number, y: number, w: number, h: number, edge = EDGE) {
  const [mx, my] = [(w * edge) / SIZE, (h * edge) / SIZE]
  const size = SIZE + edge * 2
  const field = pixelsOf(source, x - mx, y - my, w + mx * 2, h + my * 2, size)
  const windows: Float32Array[] = []
  for (let top = 0; top <= edge * 2; top++) for (let left = 0; left <= edge * 2; left++) windows.push(vectorOf(field, size, left, top).vector)
  return windows
}

/** El rol del jugador, o nada si el juego no lo muestra: en 1 contra 1 y en el equipo rival no sale. */
export function laneOf(image: CanvasImageSource, x: number, y: number, h: number, roles: Refs["roles"]): Lane | null {
  let best: { lane: Lane | null; score: number } = { lane: null, score: ROLE }
  for (const { left, top, side } of ROLE_SPOTS) {
    const windows = windowsOf(image, x + h * left, y + h * top, h * side, h * side, ROLE_EDGE)
    for (const { lane, vector } of roles) {
      const score = closest(windows, vector)
      if (score > best.score) best = { lane, score }
    }
  }
  return best.lane
}

/** Lee un lugar de la captura: los bans se comparan con los íconos y los picks con todas las skins. */
async function scanSlot(image: HTMLImageElement, rect: Rect, { kind, side: team }: Slot, refs: Refs, signal: AbortSignal): Promise<Scan | null> {
  const [w, h] = [rect.w * image.naturalWidth, rect.h * image.naturalHeight]
  const [x, y] = [rect.x * image.naturalWidth, rect.y * image.naturalHeight]
  const cut = ({ side, top }: typeof CLOSE) => [x + (w - h * side) / 2 + h * SHIFT[team], y + h * top, h * side, h * side] as const

  const area = kind === "pick" ? cut(WIDE) : ([x, y, w, h] as const)
  const pixels = pixelsOf(image, ...area, SIZE)
  const windows = windowsOf(image, ...area)
  const around = kind === "ban" ? windowsOf(image, ...area, BAN_EDGE) : windows
  const marked = refs.marks[kind].some((mark) => closest(around, mark) >= MARK[kind])
  const flat = marked || textureOf(pixels) < FLAT[kind] || (kind === "pick" && team === "red" && isShade(pixels))

  let known: Guess[] = []
  if (flat) {
    // Nadie eligió todavía: no hay a quién buscar.
  } else if (kind === "pick") {
    const found = await recallPick(image, cut(CLOSE), refs, signal)
    if (!found) return null
    known = found
  } else {
    const side = Math.min(w, h)
    const near = SCALES.flatMap((scale) => {
      const part = side * scale
      return windowsOf(image, x + (w - part) / 2, y + (h - part) / 2, part, part)
    })
    known = refs.icons.map(({ slug, vector }) => ({ slug, score: closest(near, vector) })).sort((a, b) => b.score - a.score)
  }

  const thumb = canvasOf(Math.max(1, Math.round((w / h) * 96)), 96)
  thumb.context.drawImage(image, x, y, w, h, 0, 0, thumb.canvas.width, 96)
  return { kind, thumb: thumb.canvas.toDataURL("image/jpeg", 0.85), pixels, flat, marked, windows, known, lane: kind === "pick" && team === "blue" ? laneOf(image, x, y, h, refs.roles) : null }
}

/** Suelta el hilo un momento. Con `setTimeout` el navegador lo frena a uno por segundo cuando la página queda tapada por OBS. */
const breathe = () =>
  new Promise<void>((resolve) => {
    const { port1, port2 } = new MessageChannel()
    port1.onmessage = () => {
      port1.close()
      resolve()
    }
    port2.postMessage(null)
  })

/** Lee todos los lugares. Los bans van de a uno y sueltan el hilo; los picks se reparten en segundo plano. */
export async function scanShot(image: HTMLImageElement, cells: Rect[], slots: Slot[], refs: Refs, signal: AbortSignal): Promise<Scan[] | null> {
  const jobs: Promise<Scan | null>[] = []
  for (const [index, rect] of cells.entries()) {
    await breathe()
    if (signal.aborted) return null
    jobs.push(scanSlot(image, rect, slots[index], refs, signal))
  }
  const scans = await Promise.all(jobs)
  return signal.aborted ? null : scans.flatMap((scan) => scan ?? [])
}

function flipped(pixels: Uint8ClampedArray) {
  const out = new Uint8ClampedArray(pixels.length)
  for (let at = 0; at < SIZE * SIZE; at++) {
    const from = at - (at % SIZE) + SIZE - 1 - (at % SIZE)
    out.set(pixels.subarray(from * 4, from * 4 + 4), at * 4)
  }
  return out
}

/** Los picks también en espejo: el mismo personaje se ve al revés en el otro equipo. */
const vectorsOf = ({ kind, pixels }: Sample) => (kind === "pick" ? [pixels, flipped(pixels)] : [pixels]).map((data) => vectorOf(data).vector)

const sampleVectors = new WeakMap<Sample, Float32Array[]>()
const scored = new WeakMap<Scan, WeakMap<Sample, number>>()

/** Cada par se calcula una sola vez: al aprender algo nuevo solo se compara lo nuevo. */
function similarity(scan: Scan, sample: Sample) {
  const scores = scored.get(scan) ?? new WeakMap<Sample, number>()
  scored.set(scan, scores)
  const done = scores.get(sample)
  if (done !== undefined) return done
  const vectors = sampleVectors.get(sample) ?? vectorsOf(sample)
  sampleVectors.set(sample, vectors)
  const score = Math.max(...vectors.map((vector) => closest(scan.windows, vector)))
  scores.set(sample, score)
  return score
}

/** Decide quién está en el lugar con las imágenes de la web y los recortes aprendidos. `taken` ya está en otro lugar. */
function judge(scan: Scan, samples: Sample[], taken: Set<string>): Reading {
  const { lane } = scan
  if (scan.flat) return { slug: EMPTY, status: "sure", guesses: [], lane }
  const best = new Map(scan.known.map(({ slug, score }) => [slug, score]))
  for (const sample of samples) if (sample.kind === scan.kind && (sample.kind === "ban" || sample.crop === 3)) best.set(sample.slug, Math.max(best.get(sample.slug) ?? -1, similarity(scan, sample)))
  const guesses = [...best].map(([slug, score]) => ({ slug, score })).filter(({ slug }) => !taken.has(slug)).sort((a, b) => b.score - a.score).slice(0, 3)
  const [first, second] = guesses
  if (!first) return { slug: EMPTY, status: "unknown", guesses, lane }
  const lead = first.score - (second?.score ?? 0)
  const pick = scan.kind === "pick"
  const doubt = pick ? first.score >= PICK.doubt && lead >= PICK.doubtLead : first.score >= DOUBT
  const sure = pick ? first.score >= PICK.sure && lead >= PICK.sureLead : first.score >= SURE && lead >= LEAD
  return { slug: first.slug, status: !doubt ? "unknown" : sure ? "sure" : "doubt", guesses, lane }
}

/** Lee el draft entero: un personaje seguro en un lugar ya no puede estar en otro. */
export function judgeShot(scans: Scan[], samples: Sample[]): Reading[] {
  const alone = scans.map((scan) => judge(scan, samples, new Set()))
  return scans.map((scan, slot) => {
    if (alone[slot].status === "sure") return alone[slot]
    const taken = new Set(alone.flatMap(({ slug, status }, other) => (other !== slot && status === "sure" && slug !== EMPTY ? [slug] : [])))
    return judge(scan, samples, taken)
  })
}
