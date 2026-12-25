import moba from "@/assets/imgs/arte/moba.webp"
import shooter from "@/assets/imgs/arte/shooter.webp"
import royale from "@/assets/imgs/arte/royale.webp"
import generico from "@/assets/imgs/arte/generico.webp"
import escenaMoba from "@/assets/imgs/arte/escena-moba.webp"
import escenaShooter from "@/assets/imgs/arte/escena-shooter.webp"
import escenaRoyale from "@/assets/imgs/arte/escena-royale.webp"
import escenaGeneral from "@/assets/imgs/arte/escena-general.webp"

/** Lo minimo que comparten el torneo del listado y el del detalle. */
export interface TorneoBase {
  dateStart: string
  game: string
  image?: string | null
  teamsCount?: number
  config?: { maxTeams?: number | null; registrationEnd?: string | null } | null
  payment?: { amount: number } | null
}

export type EstadoTorneo = "abierto" | "hoy" | "lleno" | "cerrado" | "finalizado"

export const ETIQUETA_ESTADO: Record<EstadoTorneo, string> = {
  abierto: "Inscripciones abiertas",
  hoy: "Se juega hoy",
  lleno: "Cupos llenos",
  cerrado: "Inscripción cerrada",
  finalizado: "Finalizado",
}

export const COLOR_ESTADO: Record<EstadoTorneo, string> = {
  abierto: "bg-maiz-500 text-noche-950",
  hoy: "bg-aji-500 text-noche-950",
  lleno: "bg-noche-700 text-sal",
  cerrado: "bg-noche-700 text-sal",
  finalizado: "bg-noche-950 text-noche-200",
}

const fechaValida = (valor?: string | null) => {
  if (!valor) return null
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? null : fecha
}

/** 0 o vacio significa que el organizador no puso limite. */
export const cuposMaximos = (torneo: TorneoBase) => Number(torneo.config?.maxTeams) || 0

const estaLleno = (torneo: TorneoBase, equipos: number) => {
  const maximo = cuposMaximos(torneo)
  return maximo > 0 && equipos >= maximo
}

/** Se cierra en la fecha limite; si no hay, cuando empieza el torneo. */
const plazoVencido = (torneo: TorneoBase, ahora: Date) => {
  const cierre = fechaValida(torneo.config?.registrationEnd) ?? fechaValida(torneo.dateStart)
  return cierre ? ahora > cierre : false
}

export const inscripcionAbierta = (
  torneo: TorneoBase,
  equipos = torneo.teamsCount ?? 0,
  ahora = new Date(),
) => !plazoVencido(torneo, ahora) && !estaLleno(torneo, equipos)

export const estadoTorneo = (
  torneo: TorneoBase,
  equipos = torneo.teamsCount ?? 0,
  ahora = new Date(),
): EstadoTorneo => {
  const inicio = fechaValida(torneo.dateStart)
  if (inicio) {
    const finDelDia = new Date(inicio)
    finDelDia.setHours(23, 59, 59, 999)
    if (ahora > finDelDia) return "finalizado"
    if (inicio.toDateString() === ahora.toDateString()) return "hoy"
  }
  if (plazoVencido(torneo, ahora)) return "cerrado"
  if (estaLleno(torneo, equipos)) return "lleno"
  return "abierto"
}

export const estaVigente = (torneo: TorneoBase) => estadoTorneo(torneo) !== "finalizado"

/** Primero lo que viene (lo mas cercano arriba) y despues lo ya jugado (lo mas reciente arriba). */
export const ordenarTorneos = <T extends TorneoBase>(torneos: T[]): T[] => {
  const momento = (torneo: T) => fechaValida(torneo.dateStart)?.getTime() ?? 0
  const vigentes = torneos.filter(estaVigente).sort((a, b) => momento(a) - momento(b))
  const jugados = torneos.filter((t) => !estaVigente(t)).sort((a, b) => momento(b) - momento(a))
  return [...vigentes, ...jugados]
}

type Arte = { portada: string; escena: string; /** Encuadre vertical de la portada, para no tapar caras */ foco?: string }

const ARTE_POR_GENERO: [RegExp, Arte][] = [
  [/mobile legends|dota|league of legends|wild rift|honor of kings/i, { portada: moba, escena: escenaMoba }],
  [/free fire|fortnite|pubg|apex|warzone/i, { portada: royale, escena: escenaRoyale }],
  [/counter|valorant|overwatch|call of duty|rainbow|left 4/i, { portada: shooter, escena: escenaShooter, foco: "14% 50%" }],
]

const ARTE_GENERAL: Arte = { portada: generico, escena: escenaGeneral }

const arteTorneo = (torneo: TorneoBase) =>
  ARTE_POR_GENERO.find(([juego]) => juego.test(torneo.game))?.[1] ?? ARTE_GENERAL

/** La imagen del organizador manda; si no subio ninguna, una portada segun el genero del juego. */
export const portadaTorneo = (torneo: TorneoBase) => torneo.image || arteTorneo(torneo).portada

export const focoPortada = (torneo: TorneoBase) => (torneo.image ? undefined : arteTorneo(torneo).foco)

/** Fondo a pantalla completa, con aire a la izquierda para el titular. */
export const escenaTorneo = (torneo: TorneoBase) => arteTorneo(torneo).escena
export const ESCENA_GENERAL = escenaGeneral

export const textoInscripcion = (torneo: TorneoBase) =>
  torneo.payment?.amount ? `${torneo.payment.amount} Bs` : "Gratis"

export const partesFecha = (valor: string) => {
  const fecha = fechaValida(valor)
  if (!fecha) return { dia: "--", mes: "", hora: "", larga: "Fecha por definir" }
  return {
    dia: String(fecha.getDate()).padStart(2, "0"),
    mes: fecha.toLocaleDateString("es", { month: "short" }).replace(".", ""),
    hora: fecha.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
    larga: fecha.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  }
}
