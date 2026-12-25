import type { Base, DesignColors, DeskDesign, Look } from "./types"
import altiplano from "@/assets/transmision/altiplano.webp"
import nocturna from "@/assets/transmision/nocturna.webp"
import valle from "@/assets/transmision/valle.webp"

type BaseInfo = {
  name: string
  description: string
  colors: DesignColors
  /** Vacío: el fondo se dibuja solo con los colores. */
  image: string
}

export const BASE_INFO: Record<Base, BaseInfo> = {
  altiplano: {
    name: "Altiplano",
    description: "Montañas de noche y esquinas escalonadas.",
    colors: { accent: "#FFBE2E", blue: "#2F7BF6", red: "#F2404B", surface: "#07181D", ink: "#F6F1E7" },
    image: altiplano,
  },
  nocturna: {
    name: "Nocturna",
    description: "Cortes en diagonal y colores de neón.",
    colors: { accent: "#C9FF3D", blue: "#5B2BFF", red: "#FF1F7A", surface: "#0D0820", ink: "#FFFFFF" },
    image: nocturna,
  },
  valle: {
    name: "Valle",
    description: "Tela clara con tejido andino.",
    colors: { accent: "#E0A11B", blue: "#14573A", red: "#B9431F", surface: "#F4E9D3", ink: "#1E1A14" },
    image: valle,
  },
  minimal: {
    name: "Minimalista",
    description: "Líneas finas para que resalte la partida.",
    colors: { accent: "#FFFFFF", blue: "#4C8DFF", red: "#FF5A5F", surface: "#111214", ink: "#F4F4F5" },
    image: "",
  },
}

export const baseLook = (base: Base): Look => ({
  base,
  colors: { ...BASE_INFO[base].colors },
  backdrop: "base",
  backgroundUrl: "",
})

/** El aspecto que se puede editar de una pantalla. El clásico no se edita: empieza en Altiplano. */
export const lookOf = ({ base, colors, backdrop, backgroundUrl }: DeskDesign): Look =>
  base === "clasico" ? baseLook("altiplano") : { base, colors, backdrop, backgroundUrl }

export const sameLook = (a: Look, b: Look) =>
  a.base === b.base &&
  a.backdrop === b.backdrop &&
  a.backgroundUrl === b.backgroundUrl &&
  (Object.keys(a.colors) as (keyof DesignColors)[]).every(
    (key) => a.colors[key].toLowerCase() === b.colors[key].toLowerCase(),
  )

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((value) => {
    const part = value / 255
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contraste entre dos colores, de 1 (iguales) a 21. */
export const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

/** Blanco o negro para escribir encima. Las letras son grandes: con 3 de contraste alcanza. */
export const textOn = (hex: string) => (contrast(hex, "#ffffff") >= 3 ? "#ffffff" : "#111111")

/** Mezcla dos colores. OBS puede traer un navegador sin color-mix. */
export const mix = (from: string, to: string, amount: number) => {
  const end = channels(to)
  return `rgb(${channels(from).map((value, i) => Math.round(value + (end[i] - value) * amount)).join(" ")})`
}
