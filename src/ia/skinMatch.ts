/**
 * Busca una cara dentro de los retratos de todas las skins. Sin nada del navegador: corre en segundo plano.
 * Primero mira todo en chico y luego afina solo lo que más se parece.
 */

/** Lado de la cara al comparar, y su mitad para la primera pasada. */
export const FACE = 14
const HALF = FACE / 2
/** Tamaños del retrato: cuánto se acerca el juego a la cara cambia con cada skin. */
const SCALES = [20, 23, 26, 30, 35, 41, 48]
const COARSE = [10, 13, 17, 21, 24]
/** De cuántos retratos se compara la cara en detalle. */
const KEEP = 50

export type Atlas = { data: Uint8ClampedArray; width: number; tile: number; columns: number; slugs: string[] }
export type Found = { slug: string; score: number }
type Level = { size: number; data: Uint8Array }
export type SkinBank = { slugs: string[]; coarse: (Level & { norms: Float32Array })[]; fine: Level[] }

/** Achica promediando toda el área que cubre cada punto: primero a lo ancho y después a lo alto. */
function shrink({ data, width, tile, columns, slugs }: Atlas, size: number): Uint8Array {
  const out = new Uint8Array(slugs.length * size * size * 3)
  const step = tile / size
  const middle = new Float32Array(tile * size * 3)
  // Cuánto aporta cada punto original a cada punto nuevo.
  const weights = new Float32Array(size * tile)
  for (let at = 0; at < size; at++)
    for (let p = 0; p < tile; p++) weights[at * tile + p] = Math.max(0, Math.min(p + 1, (at + 1) * step) - Math.max(p, at * step)) / step
  const from = Int32Array.from({ length: size }, (_, at) => Math.floor(at * step))
  const to = Int32Array.from({ length: size }, (_, at) => Math.min(tile, Math.ceil((at + 1) * step)))

  for (let index = 0; index < slugs.length; index++) {
    const start = (Math.floor(index / columns) * tile * width + (index % columns) * tile) * 4
    for (let y = 0; y < tile; y++) {
      for (let x = 0; x < size; x++) {
        for (let c = 0; c < 3; c++) {
          let sum = 0
          for (let p = from[x]; p < to[x]; p++) sum += data[start + (y * width + p) * 4 + c] * weights[x * tile + p]
          middle[(y * size + x) * 3 + c] = sum
        }
      }
    }
    const base = index * size * size * 3
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size * 3; x++) {
        let sum = 0
        for (let p = from[y]; p < to[y]; p++) sum += middle[p * size * 3 + x] * weights[y * tile + p]
        out[base + y * size * 3 + x] = sum
      }
    }
  }
  return out
}

/** Contraste de la ventana, ya sin el brillo de cada color. */
function normAt(data: Uint8Array, start: number, size: number, side: number) {
  let r = 0
  let g = 0
  let b = 0
  let squares = 0
  for (let y = 0; y < side; y++) {
    let at = start + y * size * 3
    for (let x = 0; x < side; x++) {
      const vr = data[at]
      const vg = data[at + 1]
      const vb = data[at + 2]
      at += 3
      r += vr
      g += vg
      b += vb
      squares += vr * vr + vg * vg + vb * vb
    }
  }
  return Math.sqrt(Math.max(1, squares - (r * r + g * g + b * b) / (side * side)))
}

/** De a tres colores por vuelta: es el cálculo que más se repite. */
function dotAt(query: Float32Array, data: Uint8Array, start: number, size: number, side: number) {
  let r = 0
  let g = 0
  let b = 0
  let q = 0
  const skip = (size - side) * 3
  let at = start
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      r += query[q] * data[at]
      g += query[q + 1] * data[at + 1]
      b += query[q + 2] * data[at + 2]
      q += 3
      at += 3
    }
    at += skip
  }
  return r + g + b
}

export function buildBank(atlas: Atlas): SkinBank {
  const coarse = COARSE.map((size) => {
    const data = shrink(atlas, size)
    const span = size - HALF + 1
    const norms = new Float32Array(atlas.slugs.length * span * span)
    let to = 0
    for (let index = 0; index < atlas.slugs.length; index++)
      for (let y = 0; y < span; y++) for (let x = 0; x < span; x++) norms[to++] = normAt(data, (index * size * size + y * size + x) * 3, size, HALF)
    return { size, data, norms }
  })
  return { slugs: atlas.slugs, coarse, fine: SCALES.map((size) => ({ size, data: shrink(atlas, size) })) }
}

/** Sin brillo ni contraste. `flip` la da vuelta: el juego muestra a varios en espejo. */
function queryOf(face: Uint8ClampedArray, side: number, flip: boolean) {
  const step = FACE / side
  const out = new Float32Array(side * side * 3)
  for (let c = 0; c < 3; c++) {
    let mean = 0
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        let sum = 0
        for (let dy = 0; dy < step; dy++) for (let dx = 0; dx < step; dx++) sum += face[((y * step + dy) * FACE + x * step + dx) * 4 + c]
        out[(y * side + (flip ? side - 1 - x : x)) * 3 + c] = sum / (step * step)
        mean += sum / (step * step)
      }
    }
    mean /= side * side
    for (let at = c; at < out.length; at += 3) out[at] -= mean
  }
  let total = 0
  for (const value of out) total += value * value
  const length = Math.sqrt(total) || 1
  return out.map((value) => value / length)
}

type Hint = { index: number; flip: boolean; score: number; level: number; x: number; y: number }

/** Parecido de la cara chica en una posición; -1 si se sale del retrato. */
function coarseAt(bank: SkinBank, query: Float32Array, index: number, level: number, x: number, y: number) {
  const { size, data, norms } = bank.coarse[level]
  const span = size - HALF + 1
  if (x < 0 || y < 0 || x >= span || y >= span) return -1
  return dotAt(query, data, (index * size * size + y * size + x) * 3, size, HALF) / norms[(index * span + y) * span + x]
}

/**
 * Mira la mitad de las posiciones, en tablero, y en cada tamaño completa las vecinas de la mejor.
 * Con menos se pierden caras difíciles: en una de cada cuatro, Cici dejaba de reconocerse.
 */
function hintsOf(bank: SkinBank, face: Uint8ClampedArray): Hint[] {
  const queries = [false, true].map((flip) => queryOf(face, HALF, flip))
  const hints: Hint[] = []
  for (const [side, query] of queries.entries()) {
    for (let index = 0; index < bank.slugs.length; index++) {
      // Una pista por tamaño: el mejor de la primera mirada puede no ser el mejor al afinar.
      for (let level = 0; level < bank.coarse.length; level++) {
        const best: Hint = { index, flip: side === 1, score: -1, level, x: 0, y: 0 }
        const { size, data, norms } = bank.coarse[level]
        const span = size - HALF + 1
        for (let y = 0; y < span; y++) {
          for (let x = y & 1; x < span; x += 2) {
            const score = dotAt(query, data, (index * size * size + y * size + x) * 3, size, HALF) / norms[(index * span + y) * span + x]
            if (score > best.score) {
              best.score = score
              best.x = x
              best.y = y
            }
          }
        }
        hints.push(best)
      }
    }
  }
  for (const hint of hints) {
    const { x: cx, y: cy } = hint
    for (let y = cy - 1; y <= cy + 1; y++) {
      for (let x = cx - 1; x <= cx + 1; x++) {
        const score = coarseAt(bank, queries[hint.flip ? 1 : 0], hint.index, hint.level, x, y)
        if (score > hint.score) Object.assign(hint, { score, x, y })
      }
    }
  }
  hints.sort((a, b) => b.score - a.score)
  const seen = new Set<number>()
  return hints
    .filter(({ index, flip }) => {
      const key = index * 2 + Number(flip)
      return !seen.has(key) && seen.add(key)
    })
    .slice(0, KEEP)
}

/** `face`: la cara en `FACE`×`FACE`, RGBA. Devuelve el mejor parecido de cada personaje, de mayor a menor. */
export function findFace(bank: SkinBank, face: Uint8ClampedArray): Found[] {
  const found = new Map<string, number>()
  const queries = [queryOf(face, FACE, false), queryOf(face, FACE, true)]
  for (const hint of hintsOf(bank, face)) {
    const scale = bank.coarse[hint.level].size
    let top = -1
    for (const { size, data } of bank.fine) {
      if (size < scale * 2 * 0.72 || size > scale * 2 * 1.35) continue
      const last = size - FACE
      // El centro de la cara queda donde lo vio la primera pasada, un poco más o menos.
      const [cx, cy] = [(hint.x + HALF / 2) / scale, (hint.y + HALF / 2) / scale].map((part) => Math.round(part * size - FACE / 2))
      for (let y = Math.max(0, cy - 4); y <= Math.min(last, cy + 4); y++) {
        for (let x = Math.max(0, cx - 4); x <= Math.min(last, cx + 4); x++) {
          const start = (hint.index * size * size + y * size + x) * 3
          top = Math.max(top, dotAt(queries[hint.flip ? 1 : 0], data, start, size, FACE) / normAt(data, start, size, FACE))
        }
      }
    }
    const slug = bank.slugs[hint.index]
    if (top > (found.get(slug) ?? -1)) found.set(slug, top)
  }
  return [...found].map(([slug, score]) => ({ slug, score })).sort((a, b) => b.score - a.score)
}
