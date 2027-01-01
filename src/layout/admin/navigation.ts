import {
  ClipboardCheck,
  Contact,
  GitBranch,
  Info,
  LayoutDashboard,
  Palette,
  Radio,
  Swords,
  Trophy,
  UserCog,
  UserRound,
  UserSearch,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { matchPath } from "react-router-dom"
import { canDo, type Area, type TournamentRole } from "@/lib/tournamentRoles"

export type Access = "any" | "organizer" | "manager"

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
  { to: "/admin/participaciones", label: "Torneos que juego", icon: Trophy, access: "any" },
  { to: "/admin/resultados", label: "Subir resultados", icon: ClipboardCheck, access: "any" },
  { to: "/admin/organizador", label: "Página de organizador", icon: Contact, access: "any" },
  { to: "/admin/disenos", label: "Diseños", icon: Palette, access: "organizer" },
  { to: "/admin/usuarios", label: "Usuarios", icon: UserCog, access: "manager" },
  { to: "/admin/perfil", label: "Mi perfil", icon: UserRound, access: "any", hidden: true },
]

export type TournamentPage = { segment: string; label: string; icon: LucideIcon; area: Area }

const TOURNAMENT_PAGES: TournamentPage[] = [
  { segment: "", label: "Información", icon: Info, area: "manage" },
  { segment: "equipos", label: "Equipos", icon: UsersRound, area: "compete" },
  { segment: "versus", label: "Versus", icon: Swords, area: "compete" },
  { segment: "bracket", label: "Bracket", icon: GitBranch, area: "compete" },
  { segment: "resultados", label: "Resultados", icon: ClipboardCheck, area: "compete" },
]

const OBS_PAGE: TournamentPage = { segment: "obs", label: "Transmisión", icon: Radio, area: "broadcast" }

/** Buscar equipo solo existe en Mobile Legends. */
const AGENTS_PAGE: TournamentPage = { segment: "jugadores", label: "Sin equipo", icon: UserSearch, area: "compete" }

/** Secciones del torneo que puede abrir ese rol. */
export const pagesFor = (game?: string, role?: TournamentRole | null) =>
  (game === "Mobile Legends" ? [...TOURNAMENT_PAGES, AGENTS_PAGE, OBS_PAGE] : TOURNAMENT_PAGES).filter((page) =>
    canDo(role ?? "owner", page.area)
  )

export const canOpen = (segment: string, role: TournamentRole) => {
  const page = [...TOURNAMENT_PAGES, AGENTS_PAGE, OBS_PAGE].find((item) => item.segment === segment)
  return !page || canDo(role, page.area)
}

export const tournamentPath = (id: string, segment = "") =>
  segment ? `/admin/torneo/${segment}/${id}` : `/admin/torneo/${id}`

/** Primera sección que puede abrir quien ayuda en el torneo. */
export const tournamentHome = (item: { _id: string; game?: string; myRole?: TournamentRole | null }) =>
  tournamentPath(item._id, pagesFor(item.game, item.myRole)[0]?.segment)

export const canAccess = (access: Access, organizer: boolean, manager: boolean) => {
  if (access === "organizer") return organizer
  if (access === "manager") return manager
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
