import { useEffect, useRef, useState } from "react"
import { channels, type Frame } from "@/broadcast/looks"
import type { DesignColors } from "@/broadcast/types"

const SIZE = 512
/** Alcanza para una galería entera; al mover un color se crean muchos que ya no hacen falta. */
const KEEP = 40

const images = new Map<string, Promise<HTMLImageElement>>()
const tinted = new Map<string, string>()

const load = (src: string) => {
  const known = images.get(src)
  if (known) return known
  const image = new Image()
  const task = new Promise<HTMLImageElement>((resolve, reject) => {
    image.onload = () => resolve(image)
    image.onerror = () => {
      images.delete(src)
      reject(new Error("marco"))
    }
  })
  image.src = src
  images.set(src, task)
  return task
}

/** Color de cada nivel de gris: sombra profunda, el color del diseño y un brillo casi blanco. */
const metal = (color: number[], level: number) => {
  const [from, to, at] = level < 0.5
    ? [color.map((value) => value * 0.16), color, level * 2]
    : [color, color.map((value) => value + (255 - value) * 0.84), level * 2 - 1]
  return from.map((value, i) => value + (to[i] - value) * at)
}

/** Pinta el marco gris con el color del diseño. Así el metal sigue a "Personalizar". */
const tint = (image: HTMLImageElement, hex: string, flat: boolean) => {
  const canvas = document.createElement("canvas")
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext("2d")
  if (!context) return ""
  context.drawImage(image, 0, 0, SIZE, SIZE)
  const pixels = context.getImageData(0, 0, SIZE, SIZE)
  const color = channels(hex)
  const ramp = Array.from({ length: 256 }, (_, level) => (flat ? color : metal(color, level / 255)))
  for (let i = 0; i < pixels.data.length; i += 4) {
    if (!pixels.data[i + 3]) continue
    pixels.data.set(ramp[pixels.data[i]], i)
  }
  context.putImageData(pixels, 0, 0)
  return canvas.toDataURL("image/webp", 0.9)
}

/** Dirección del marco del estilo, ya con el color del diseño. Vacía hasta que carga. */
export function useFrame(frame: Frame | undefined, colors: DesignColors) {
  const color = frame ? colors[frame.tint].toLowerCase() : ""
  const key = frame ? `${frame.image} ${color}` : ""
  const [, redraw] = useState(0)
  const last = useRef("")

  useEffect(() => {
    if (!frame || tinted.has(key)) return
    let alive = true
    load(frame.image).then(
      (image) => {
        if (!alive) return
        if (!tinted.has(key)) tinted.set(key, tint(image, color, frame.tint === "ink"))
        if (tinted.size > KEEP) tinted.delete(tinted.keys().next().value ?? "")
        redraw((count) => count + 1)
      },
      () => undefined,
    )
    return () => {
      alive = false
    }
  }, [frame, key, color])

  if (!frame) return ""
  last.current = tinted.get(key) ?? last.current
  return last.current
}
