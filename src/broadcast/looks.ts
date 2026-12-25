import type { Base, DesignColors, DeskDesign, Look } from "./types"
import altiplano from "@/assets/transmision/altiplano.webp"
import nocturna from "@/assets/transmision/nocturna.webp"
import valle from "@/assets/transmision/valle.webp"
import estadio from "@/assets/transmision/estadio.webp"
import templo from "@/assets/transmision/templo.webp"
import historieta from "@/assets/transmision/historieta.webp"
import carnaval from "@/assets/transmision/carnaval.webp"

/** Cómo acomoda sus piezas un estilo. */
export type Layout = {
  /** Jugadores de la presentación: enfrentados fila a fila, o una columna por equipo. */
  roster: "filas" | "columnas"
  /** Personajes del draft: debajo de los equipos o encima. */
  picks: "abajo" | "arriba"
  /** Lado del retrato del MVP, y de la llave en la espera. */
  star: "izq" | "der"
}

type BaseInfo = {
  name: string
  description: string
  colors: DesignColors
  /** Vacío: el fondo se dibuja solo con los colores. */
  image: string
  layout: Layout
}

const CLASSIC_LAYOUT: Layout = { roster: "filas", picks: "abajo", star: "izq" }

export const BASE_INFO: Record<Base, BaseInfo> = {
  altiplano: {
    name: "Altiplano",
    description: "Montañas de noche y esquinas escalonadas.",
    colors: { accent: "#FFBE2E", blue: "#2F7BF6", red: "#F2404B", surface: "#07181D", ink: "#F6F1E7" },
    image: altiplano,
    layout: CLASSIC_LAYOUT,
  },
  nocturna: {
    name: "Nocturna",
    description: "Cortes en diagonal y colores de neón.",
    colors: { accent: "#C9FF3D", blue: "#5B2BFF", red: "#FF1F7A", surface: "#0D0820", ink: "#FFFFFF" },
    image: nocturna,
    layout: CLASSIC_LAYOUT,
  },
  valle: {
    name: "Valle",
    description: "Tela clara con tejido andino.",
    colors: { accent: "#E0A11B", blue: "#14573A", red: "#B9431F", surface: "#F4E9D3", ink: "#1E1A14" },
    image: valle,
    layout: CLASSIC_LAYOUT,
  },
  minimal: {
    name: "Minimalista",
    description: "Líneas finas para que resalte la partida.",
    colors: { accent: "#FFFFFF", blue: "#4C8DFF", red: "#FF5A5F", surface: "#111214", ink: "#F4F4F5" },
    image: "",
    layout: CLASSIC_LAYOUT,
  },
  estadio: {
    name: "Estadio",
    description: "Reflectores y placas de noche de final.",
    colors: { accent: "#FFD91A", blue: "#1557FF", red: "#E3222F", surface: "#0A1230", ink: "#FFFFFF" },
    image: estadio,
    layout: { roster: "columnas", picks: "arriba", star: "der" },
  },
  templo: {
    name: "Templo",
    description: "Piedra tallada con filos de bronce.",
    colors: { accent: "#D9A441", blue: "#1D6C86", red: "#A8392B", surface: "#0E1F17", ink: "#F3EBD2" },
    image: templo,
    layout: { roster: "columnas", picks: "abajo", star: "izq" },
  },
  historieta: {
    name: "Historieta",
    description: "Viñetas de cómic con contorno negro.",
    colors: { accent: "#FFC400", blue: "#1C6FE8", red: "#E5252A", surface: "#FFFFFF", ink: "#141414" },
    image: historieta,
    layout: { roster: "filas", picks: "arriba", star: "der" },
  },
  carnaval: {
    name: "Carnaval",
    description: "Serpentinas y papel picado de Oruro.",
    colors: { accent: "#FFC21F", blue: "#008C95", red: "#F0335F", surface: "#4A0B34", ink: "#FFF6E9" },
    image: carnaval,
    layout: { roster: "columnas", picks: "arriba", star: "izq" },
  },
}

/** Una pestaña de OBS sin actualizar puede recibir un estilo que todavía no conoce. */
export const knownBase = (base: Base): Base => (base in BASE_INFO ? base : "altiplano")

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
