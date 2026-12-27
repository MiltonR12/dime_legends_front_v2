import { SIDES, type Side } from "./types"

export type SlotKind = "ban" | "pick"
export type GroupKey = `${Side}-${SlotKind}`
/** Zona que cubre los cinco lugares de un equipo, en fracciones de la imagen. `gap` es la separación, medida en lugares. */
export type Box = { x: number; y: number; w: number; h: number; gap: number }
export type Boxes = Record<GroupKey, Box>
export type Rect = Omit<Box, "gap">

const COUNT = 5
const MIN = 0.02
const KEY = "dime-draft-boxes"

export const GROUPS: { key: GroupKey; side: Side; kind: SlotKind; label: string }[] = (["ban", "pick"] as const).flatMap((kind) =>
  SIDES.map((side) => ({
    key: `${side}-${kind}` as const,
    side,
    kind,
    label: `${kind === "ban" ? "Bans" : "Picks"} ${side === "blue" ? "azul" : "rojo"}`,
  })),
)

/** Los veinte lugares, en el mismo orden que devuelve `cellsOf`. */
export const SLOTS = GROUPS.flatMap((group) => Array.from({ length: COUNT }, (_, index) => ({ ...group, index })))

/** Punto de partida: bans arriba y personajes a los costados. Cada pantalla se acomoda a mano. */
export const DEFAULT_BOXES: Boxes = {
  "blue-ban": { x: 0.16, y: 0.06, w: 0.232, h: 0.07, gap: 0.2 },
  "red-ban": { x: 0.608, y: 0.06, w: 0.232, h: 0.07, gap: 0.2 },
  "blue-pick": { x: 0.02, y: 0.17, w: 0.12, h: 0.7, gap: 0.1 },
  "red-pick": { x: 0.86, y: 0.17, w: 0.12, h: 0.7, gap: 0.1 },
}

/** Parte la zona por su lado más largo. `ratio` es ancho entre alto de la imagen. */
export function splitBox({ x, y, w, h, gap }: Box, ratio: number): Rect[] {
  const across = w * ratio >= h
  const size = (across ? w : h) / (COUNT + (COUNT - 1) * gap)
  return Array.from({ length: COUNT }, (_, index) => {
    const start = index * size * (1 + gap)
    return across ? { x: x + start, y, w: size, h } : { x, y: y + start, w, h: size }
  })
}

export const cellsOf = (boxes: Boxes, ratio: number) => GROUPS.flatMap(({ key }) => splitBox(boxes[key], ratio))

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export type Grip = "move" | "nw" | "ne" | "sw" | "se"

/** Mueve la zona o estira una esquina, sin salirse de la imagen. */
export function dragBox(box: Box, grip: Grip, dx: number, dy: number): Box {
  if (grip === "move") return { ...box, x: clamp(box.x + dx, 0, 1 - box.w), y: clamp(box.y + dy, 0, 1 - box.h) }
  const right = box.x + box.w
  const bottom = box.y + box.h
  const x = grip.endsWith("w") ? clamp(box.x + dx, 0, right - MIN) : box.x
  const y = grip.startsWith("n") ? clamp(box.y + dy, 0, bottom - MIN) : box.y
  return {
    ...box,
    x,
    y,
    w: (grip.endsWith("e") ? clamp(right + dx, x + MIN, 1) : right) - x,
    h: (grip.startsWith("s") ? clamp(bottom + dy, y + MIN, 1) : bottom) - y,
  }
}

export const mirrorBox = (box: Box): Box => ({ ...box, x: 1 - box.x - box.w })

function boxFrom(value: unknown): Box | null {
  if (typeof value !== "object" || value === null) return null
  const [x, y, w, h, gap] = ["x", "y", "w", "h", "gap"].map((key) => Number(Reflect.get(value, key)))
  const fits = [x, y, w, h, gap].every((part) => part >= 0 && part <= 1) && w >= MIN && h >= MIN && x + w <= 1.001 && y + h <= 1.001
  return fits ? { x, y, w, h, gap } : null
}

/** Las zonas de cada forma de pantalla. Una captura de celular no mueve las de OBS. */
export type SavedBoxes = Partial<Record<string, Boxes>>

/** Las capturas con la misma forma comparten zonas, aunque tengan otro tamaño. */
export const shapeOf = (width: number, height: number) => (width / height).toFixed(2)

function boxesFrom(value: unknown): Boxes | null {
  if (typeof value !== "object" || value === null) return null
  const entries = GROUPS.map(({ key }) => [key, boxFrom(Reflect.get(value, key))] as const)
  return entries.every(([, box]) => box) ? (Object.fromEntries(entries) as Boxes) : null
}

/** Lo acomodado en este navegador. */
export function readBoxes(): SavedBoxes {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "")
    if (typeof saved !== "object" || saved === null) return {}
    return Object.fromEntries(
      Object.entries(saved).flatMap(([shape, value]) => {
        const boxes = boxesFrom(value)
        return boxes ? [[shape, boxes]] : []
      }),
    )
  } catch {
    return {}
  }
}

export function saveBoxes(boxes: SavedBoxes) {
  try {
    localStorage.setItem(KEY, JSON.stringify(boxes))
  } catch {
    // Sin espacio o en modo privado: valen solo hasta cerrar.
  }
}
