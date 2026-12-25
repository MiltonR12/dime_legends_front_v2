export type StaffRole = "admin" | "referee" | "broadcast"
export type TournamentRole = "owner" | StaffRole

/** Parte del panel del torneo: información, equipos y partidas, o transmisión. */
export type Area = "manage" | "compete" | "broadcast"

const AREAS: Record<TournamentRole, readonly Area[]> = {
  owner: ["manage", "compete", "broadcast"],
  admin: ["manage", "compete", "broadcast"],
  referee: ["compete"],
  broadcast: ["broadcast"],
}

export const canDo = (role: TournamentRole, area: Area) => AREAS[role].includes(area)

export const STAFF_ROLES: StaffRole[] = ["admin", "referee", "broadcast"]

export const ROLE_INFO: Record<StaffRole, { label: string; text: string; invited: string }> = {
  admin: {
    label: "Administrador",
    text: "Todo, menos eliminar el torneo o invitar.",
    invited: "Podrás editar la información del torneo, los equipos, las partidas y la transmisión.",
  },
  referee: {
    label: "Árbitro",
    text: "Equipos, partidas y resultados.",
    invited: "Podrás aprobar equipos, armar las partidas y poner los resultados.",
  },
  broadcast: {
    label: "Transmisión",
    text: "Solo la mesa de la transmisión.",
    invited: "Podrás manejar la mesa de la transmisión.",
  },
}

/** La mesa de transmisión solo existe en Mobile Legends. */
export const rolesFor = (game?: string) =>
  STAFF_ROLES.filter((role) => role !== "broadcast" || game === "Mobile Legends")
