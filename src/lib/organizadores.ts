import type { ListTournament } from "@/app/redux/tournament/tournament"

export interface Organizador {
  nombre: string
  avatar?: string | null
  torneos: ListTournament[]
  juegos: string[]
  equipos: number
}

type Persona = { firstName: string; lastName: string } | null | undefined

export const nombreOrganizador = (persona: Persona) =>
  persona ? `${persona.firstName} ${persona.lastName}`.replace(/\s+/g, " ").trim() : ""

export const enlaceOrganizador = (nombre: string) => `/torneos?organizador=${encodeURIComponent(nombre)}`

/** Agrupa por nombre porque el listado de la API no incluye el id de quien organiza. */
export const agruparOrganizadores = (torneos: ListTournament[]): Organizador[] => {
  const grupos = new Map<string, Organizador>()
  for (const torneo of torneos) {
    const nombre = nombreOrganizador(torneo.createdBy)
    if (!nombre) continue
    const grupo = grupos.get(nombre) ?? { nombre, avatar: torneo.createdBy?.avatar, torneos: [], juegos: [], equipos: 0 }
    grupo.torneos.push(torneo)
    grupo.equipos += torneo.teamsCount || 0
    if (!grupo.juegos.includes(torneo.game)) grupo.juegos.push(torneo.game)
    grupos.set(nombre, grupo)
  }
  return [...grupos.values()].sort((a, b) => b.torneos.length - a.torneos.length)
}
