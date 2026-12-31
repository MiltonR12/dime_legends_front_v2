import type { Base, DesignColors, DeskDesign, Look } from "./types"
import salar from "@/assets/transmision/salar.webp"
import brasa from "@/assets/transmision/brasa.webp"
import altiplano from "@/assets/transmision/altiplano.webp"
import nocturna from "@/assets/transmision/nocturna.webp"
import valle from "@/assets/transmision/valle.webp"
import estadio from "@/assets/transmision/estadio.webp"
import templo from "@/assets/transmision/templo.webp"
import historieta from "@/assets/transmision/historieta.webp"
import carnaval from "@/assets/transmision/carnaval.webp"
import dinastia from "@/assets/transmision/dinastia.webp"
import marcoDinastia from "@/assets/transmision/marco-dinastia.webp"
import abismo from "@/assets/transmision/abismo.webp"
import marcoAbismo from "@/assets/transmision/marco-abismo.webp"
import astral from "@/assets/transmision/astral.webp"
import marcoAstral from "@/assets/transmision/marco-astral.webp"
import forja from "@/assets/transmision/forja.webp"
import marcoForja from "@/assets/transmision/marco-forja.webp"
import cromo from "@/assets/transmision/cromo.webp"
import marcoCromo from "@/assets/transmision/marco-cromo.webp"
import tinta from "@/assets/transmision/tinta.webp"
import marcoTinta from "@/assets/transmision/marco-tinta.webp"
import jardin from "@/assets/transmision/jardin.webp"
import marcoJardin from "@/assets/transmision/marco-jardin.webp"
import glaciar from "@/assets/transmision/glaciar.webp"
import marcoGlaciar from "@/assets/transmision/marco-glaciar.webp"
import vitral from "@/assets/transmision/vitral.webp"
import marcoVitral from "@/assets/transmision/marco-vitral.webp"
import bosque from "@/assets/transmision/bosque.webp"
import marcoBosque from "@/assets/transmision/marco-bosque.webp"

/** Cómo acomoda sus piezas un estilo. */
export type Layout = {
  /** Jugadores de la presentación: enfrentados fila a fila, una columna por equipo, o junto a un escudo grande. */
  roster: "filas" | "columnas" | "escudos"
  /**
   * Personajes del draft: debajo de los equipos, encima, en columnas a los lados, en un ramo de medallones,
   * en ventanas ojivales, en cristales inclinados, o con el último elegido en grande.
   */
  picks: "abajo" | "arriba" | "lados" | "medallones" | "ventanales" | "cristales" | "protagonista"
  /** Lado del retrato del MVP, y de la llave en la espera. */
  star: "izq" | "der"
  /** Retrato del MVP: en un marco, o a toda altura y fundido con el fondo. */
  mvp: "marco" | "pleno"
  /** Bans más anchos que altos, para las formas inclinadas. */
  bans?: "anchos"
  /** Los elegidos del draft van en el marco tallado en vez de recortados con la forma del estilo. */
  framed?: boolean
  /** Equipo en la carga: en esquinas opuestas, siempre a la izquierda, o en una cinta sobre su fila. */
  load: "diagonal" | "lado" | "cinta"
}

/** Marco tallado de un estilo. La imagen va en grises y se tiñe con un color del diseño. */
export type Frame = {
  image: string
  /** Lado de la esquina, en % de la imagen. */
  slice: number
  /** Dónde queda la barra dentro de la esquina, de 0 a 1. */
  edge: number
  tint: "accent" | "ink"
}

type BaseInfo = {
  name: string
  description: string
  colors: DesignColors
  /** Vacío: el fondo se dibuja solo con los colores. */
  image: string
  /** Retratos decorativos para la presentación de los equipos. */
  portraits?: [string, string]
  layout: Layout
  frame?: Frame
}

const CLASSIC_LAYOUT: Layout = { roster: "filas", picks: "abajo", star: "izq", mvp: "marco", load: "diagonal" }

export const BASE_INFO: Record<Base, BaseInfo> = {
  salar: {
    name: "Salar Eléctrico",
    description: "Reflejos cian y lilas sobre el salar azul.",
    colors: { accent: "#83E8FF", blue: "#125CC2", red: "#A33CB8", surface: "#09182C", ink: "#ECF9FF" },
    image: salar,
    portraits: ["ling", "lunox"],
    layout: { roster: "filas", picks: "cristales", star: "der", mvp: "pleno", load: "diagonal", bans: "anchos" },
  },
  brasa: {
    name: "Brasa Andina",
    description: "Obsidiana oscura, cobre y brasas en movimiento.",
    colors: { accent: "#FFB36C", blue: "#136F82", red: "#A83D29", surface: "#1B100D", ink: "#FFF0DF" },
    image: brasa,
    portraits: ["valir", "martis"],
    layout: { roster: "escudos", picks: "protagonista", star: "izq", mvp: "pleno", load: "cinta" },
  },
  jardin: {
    name: "Jardín",
    description: "Peonías, glicinas y mariposas en rosa.",
    colors: { accent: "#CF4C86", blue: "#6673D9", red: "#DB4A66", surface: "#FFF3F8", ink: "#4A1836" },
    image: jardin,
    portraits: ["kagura", "odette"],
    layout: { roster: "escudos", picks: "medallones", star: "der", mvp: "pleno", load: "cinta" },
    frame: { image: marcoJardin, slice: 32, edge: 0.15, tint: "accent" },
  },
  glaciar: {
    name: "Glaciar",
    description: "Cristales de hielo, nieve y aurora boreal.",
    colors: { accent: "#138FB4", blue: "#2358C4", red: "#C4355F", surface: "#EEF7FD", ink: "#0E2A44" },
    image: glaciar,
    portraits: ["aurora", "miya"],
    layout: { bans: "anchos", roster: "columnas", picks: "cristales", star: "izq", mvp: "pleno", load: "diagonal" },
    frame: { image: marcoGlaciar, slice: 28, edge: 0.1, tint: "accent" },
  },
  vitral: {
    name: "Vitral",
    description: "Catedral gótica con luz de colores.",
    colors: { accent: "#C792FF", blue: "#2B50C8", red: "#B51F42", surface: "#150D1E", ink: "#F8F0E0" },
    image: vitral,
    portraits: ["silvanna", "cecilion"],
    layout: { roster: "escudos", picks: "ventanales", star: "izq", mvp: "pleno", load: "lado" },
    frame: { image: marcoVitral, slice: 31, edge: 0.2, tint: "accent" },
  },
  bosque: {
    name: "Bosque",
    description: "Raíces antiguas, hongos y luciérnagas.",
    colors: { accent: "#C3E05A", blue: "#22789A", red: "#B4482C", surface: "#0B1A12", ink: "#F2F6E4" },
    image: bosque,
    portraits: ["belerick", "estes"],
    layout: { roster: "columnas", picks: "protagonista", star: "der", mvp: "pleno", load: "diagonal" },
    frame: { image: marcoBosque, slice: 33, edge: 0.13, tint: "accent" },
  },
  dinastia: {
    name: "Dinastía",
    description: "Obsidiana, terciopelo rojo y filigrana de oro.",
    colors: { accent: "#E9B949", blue: "#1F4FB5", red: "#B3142D", surface: "#120C0E", ink: "#FBF1DC" },
    image: dinastia,
    portraits: ["alucard", "freya"],
    layout: { roster: "escudos", picks: "abajo", star: "izq", mvp: "pleno", load: "diagonal" },
    frame: { image: marcoDinastia, slice: 24.5, edge: 0.086, tint: "accent" },
  },
  abismo: {
    name: "Abismo",
    description: "Un palacio hundido, corales y nácar.",
    colors: { accent: "#3DF0D0", blue: "#1574E0", red: "#E0357A", surface: "#04121F", ink: "#E8FBFF" },
    image: abismo,
    portraits: ["kadita", "atlas"],
    layout: { roster: "escudos", picks: "lados", star: "izq", mvp: "pleno", load: "cinta" },
    frame: { image: marcoAbismo, slice: 32, edge: 0.03, tint: "accent" },
  },
  astral: {
    name: "Astral",
    description: "Observatorio entre estrellas, lunas y órbitas.",
    colors: { accent: "#F6D78B", blue: "#3F6BFF", red: "#D8418F", surface: "#0E1238", ink: "#F5F3FF" },
    image: astral,
    portraits: ["novaria", "yve"],
    layout: { roster: "escudos", picks: "lados", star: "der", mvp: "pleno", load: "diagonal" },
    frame: { image: marcoAstral, slice: 23.5, edge: 0.09, tint: "accent" },
  },
  forja: {
    name: "Forja",
    description: "Acero remachado y ríos de lava.",
    colors: { accent: "#FF8A1F", blue: "#2F78A8", red: "#C8281A", surface: "#161210", ink: "#FFF3E6" },
    image: forja,
    portraits: ["terizla", "thamuz"],
    layout: { roster: "columnas", picks: "abajo", star: "der", mvp: "pleno", load: "lado" },
    frame: { image: marcoForja, slice: 24, edge: 0.1, tint: "accent" },
  },
  cromo: {
    name: "Cromo",
    description: "Metal líquido y reflejos de holograma.",
    colors: { accent: "#7A4DFF", blue: "#2B6BFF", red: "#F0317A", surface: "#F3F1FA", ink: "#17142B" },
    image: cromo,
    portraits: ["natan", "ixia"],
    layout: { bans: "anchos", roster: "escudos", picks: "lados", star: "der", mvp: "pleno", load: "cinta" },
    frame: { image: marcoCromo, slice: 27, edge: 0.11, tint: "accent" },
  },
  tinta: {
    name: "Tinta",
    description: "Pincel japonés sobre papel de arroz.",
    colors: { accent: "#C2281E", blue: "#1D3557", red: "#A61E1E", surface: "#F2EBDD", ink: "#17130F" },
    image: tinta,
    portraits: ["hayabusa", "hanabi"],
    layout: { framed: true, roster: "columnas", picks: "arriba", star: "izq", mvp: "pleno", load: "lado" },
    frame: { image: marcoTinta, slice: 24, edge: 0.22, tint: "ink" },
  },
  altiplano: {
    name: "Altiplano",
    description: "Montañas de noche y esquinas escalonadas.",
    colors: { accent: "#FFBE2E", blue: "#2F7BF6", red: "#F2404B", surface: "#07181D", ink: "#F6F1E7" },
    image: altiplano,
    portraits: ["tigreal", "zilong"],
    layout: CLASSIC_LAYOUT,
  },
  nocturna: {
    name: "Nocturna",
    description: "Cortes en diagonal y colores de neón.",
    colors: { accent: "#C9FF3D", blue: "#5B2BFF", red: "#FF1F7A", surface: "#0D0820", ink: "#FFFFFF" },
    image: nocturna,
    portraits: ["gusion", "karina"],
    layout: { ...CLASSIC_LAYOUT, bans: "anchos" },
  },
  valle: {
    name: "Valle",
    description: "Tela clara con tejido andino.",
    colors: { accent: "#E0A11B", blue: "#14573A", red: "#B9431F", surface: "#F4E9D3", ink: "#1E1A14" },
    image: valle,
    portraits: ["rafaela", "floryn"],
    layout: { ...CLASSIC_LAYOUT, load: "cinta" },
  },
  minimal: {
    name: "Minimalista",
    description: "Líneas finas para que resalte la partida.",
    colors: { accent: "#FFFFFF", blue: "#4C8DFF", red: "#FF5A5F", surface: "#111214", ink: "#F4F4F5" },
    image: "",
    layout: { ...CLASSIC_LAYOUT, load: "lado" },
  },
  estadio: {
    name: "Estadio",
    description: "Reflectores y placas de noche de final.",
    colors: { accent: "#FFD91A", blue: "#1557FF", red: "#E3222F", surface: "#0A1230", ink: "#FFFFFF" },
    image: estadio,
    portraits: ["bruno", "chou"],
    layout: { bans: "anchos", roster: "columnas", picks: "arriba", star: "der", mvp: "marco", load: "lado" },
  },
  templo: {
    name: "Templo",
    description: "Piedra tallada con filos de bronce.",
    colors: { accent: "#D9A441", blue: "#1D6C86", red: "#A8392B", surface: "#0E1F17", ink: "#F3EBD2" },
    image: templo,
    portraits: ["minotaur", "khufra"],
    layout: { roster: "columnas", picks: "abajo", star: "izq", mvp: "marco", load: "cinta" },
  },
  historieta: {
    name: "Historieta",
    description: "Viñetas de cómic con contorno negro.",
    colors: { accent: "#FFC400", blue: "#1C6FE8", red: "#E5252A", surface: "#FFFFFF", ink: "#141414" },
    image: historieta,
    portraits: ["layla", "clint"],
    layout: { roster: "filas", picks: "arriba", star: "der", mvp: "marco", load: "diagonal" },
  },
  carnaval: {
    name: "Carnaval",
    description: "Serpentinas y papel picado de Oruro.",
    colors: { accent: "#FFC21F", blue: "#008C95", red: "#F0335F", surface: "#4A0B34", ink: "#FFF6E9" },
    image: carnaval,
    portraits: ["harley", "angela"],
    layout: { roster: "columnas", picks: "arriba", star: "izq", mvp: "marco", load: "cinta" },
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

/** Rojo, verde y azul de un color #rrggbb. */
export const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))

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
