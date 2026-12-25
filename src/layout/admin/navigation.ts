import {
  Contact,
  GitBranch,
  Info,
  LayoutDashboard,
  Radio,
  Swords,
  UserCog,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { matchPath } from "react-router-dom"

export type Access = "any" | "organizer" | "superadmin"

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  access: Access
  end?: boolean
  /** Se llega desde el menú de la cuenta, no desde la lista. */
  hidden?: boolean
}

export const CREATE_PATH = "/admin/torneo/create"

export const NAV: NavItem[] = [
  { to: "/admin", label: "Resumen", icon: LayoutDashboard, access: "any", end: true },
  { to: "/admin/equipos", label: "Mis equipos", icon: UsersRound, access: "any" },
  { to: "/admin/organizador", label: "Página de organizador", icon: Contact, access: "any" },
  { to: "/admin/usuarios", label: "Usuarios", icon: UserCog, access: "superadmin" },
  { to: "/admin/perfil", label: "Mi perfil", icon: UserRound, access: "any", hidden: true },
]

export type TournamentPage = { segment: string; label: string; icon: LucideIcon }

const TOURNAMENT_PAGES: TournamentPage[] = [
  { segment: "", label: "Información", icon: Info },
  { segment: "equipos", label: "Equipos", icon: UsersRound },
  { segment: "versus", label: "Versus", icon: Swords },
  { segment: "bracket", label: "Bracket", icon: GitBranch },
]

const OBS_PAGE: TournamentPage = { segment: "obs", label: "Transmisión", icon: Radio }

export const pagesFor = (game?: string) =>
  game === "Mobile Legends" ? [...TOURNAMENT_PAGES, OBS_PAGE] : TOURNAMENT_PAGES

export const tournamentPath = (id: string, segment = "") =>
  segment ? `/admin/torneo/${segment}/${id}` : `/admin/torneo/${id}`

export const canAccess = (access: Access, organizer: boolean, superAdmin: boolean) => {
  if (access === "organizer") return organizer
  if (access === "superadmin") return superAdmin
  return true
}

export const isHere = (pathname: string, item: NavItem) =>
  item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`)

/** Torneo y sección abiertos ahora, según la dirección. */
export const openTournament = (pathname: string) => {
  if (pathname === CREATE_PATH) return null
  const section = matchPath("/admin/torneo/:segment/:id", pathname)
  if (section?.params.id) return { id: section.params.id, segment: section.params.segment ?? "" }
  const info = matchPath("/admin/torneo/:id", pathname)
  return info?.params.id ? { id: info.params.id, segment: "" } : null
}
