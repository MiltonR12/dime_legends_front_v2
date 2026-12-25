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
  phase?: "inscription" | "running" | "finished"
}

export type EstadoTorneo = "abierto" | "hoy" | "curso" | "lleno" | "cerrado" | "finalizado"

export const ETIQUETA_ESTADO: Record<EstadoTorneo, string> = {
  abierto: "Inscripciones abiertas",
  hoy: "Se juega hoy",
  curso: "En curso",
  lleno: "Cupos llenos",
  cerrado: "Inscripción cerrada",
  finalizado: "Finalizado",
}

export const COLOR_ESTADO: Record<EstadoTorneo, string> = {
  abierto: "bg-maiz-500 text-noche-950",
  hoy: "bg-aji-500 text-noche-950",
  curso: "bg-aji-500 text-noche-950",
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

/** Torneos anteriores a las fases: se cierran en la fecha limite o, si no hay, cuando empiezan. */
const plazoVencido = (torneo: TorneoBase, ahora: Date) => {
  const cierre = fechaValida(torneo.config?.registrationEnd) ?? fechaValida(torneo.dateStart)
  return cierre ? ahora > cierre : false
}

const diaTerminado = (torneo: TorneoBase, ahora: Date) => {
  const inicio = fechaValida(torneo.dateStart)
  return inicio ? ahora > new Date(new Date(inicio).setHours(23, 59, 59, 999)) : false
}

/**
 * La fase que marca el organizador manda, igual que en el servidor: la inscripcion esta abierta
 * mientras la fase sea "inscription" y queden cupos. Las fechas solo deciden si no hay fase.
 */
export const estadoTorneo = (
  torneo: TorneoBase,
  equipos = torneo.teamsCount ?? 0,
  ahora = new Date(),
): EstadoTorneo => {
  if (torneo.phase === "finished") return "finalizado"
  if (torneo.phase === "running") return "curso"
  if (!torneo.phase && diaTerminado(torneo, ahora)) return "finalizado"
  if (estaLleno(torneo, equipos)) return "lleno"
  if (!torneo.phase && plazoVencido(torneo, ahora)) return "cerrado"
  if (fechaValida(torneo.dateStart)?.toDateString() === ahora.toDateString()) return "hoy"
  return "abierto"
}

export const inscripcionAbierta = (torneo: TorneoBase, equipos = torneo.teamsCount ?? 0) =>
  ["abierto", "hoy"].includes(estadoTorneo(torneo, equipos))

export const estaVigente = (torneo: TorneoBase) => estadoTorneo(torneo) !== "finalizado"

/** Primero lo que viene (lo mas cercano arriba), luego lo que ya empezo y al final lo jugado. */
export const ordenarTorneos = <T extends TorneoBase>(torneos: T[]): T[] => {
  const hoy = new Date().setHours(0, 0, 0, 0)
  const momento = (torneo: T) => fechaValida(torneo.dateStart)?.getTime() ?? 0
  const grupo = (torneo: T) => (!estaVigente(torneo) ? 2 : momento(torneo) >= hoy ? 0 : 1)
  return [...torneos].sort(
    (a, b) => grupo(a) - grupo(b) || (grupo(a) === 0 ? momento(a) - momento(b) : momento(b) - momento(a)),
  )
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
