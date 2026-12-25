import { Link, useLocation } from "react-router-dom"
import { Check, ChevronDown, ChevronRight, ExternalLink } from "lucide-react"
import { useTournamentRole } from "@/hooks/staff"
import { useTournament } from "@/hooks/tournament"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { Hint } from "@/components/ui/tooltip"
import { CREATE_PATH, NAV, isHere, openTournament, pagesFor, tournamentHome, tournamentPath } from "./navigation"

const Divider = () => <ChevronRight className="h-3.5 w-3.5 shrink-0 text-admin-border-strong" aria-hidden />

/** Dice dónde estás. En un torneo, la última parte también cambia de sección. */
function Trail() {
  const { pathname } = useLocation()
  const current = openTournament(pathname)
  const { role, isLoading: checking } = useTournamentRole(current?.id)
  // Sin rol no se pide: al eliminar un torneo o salir de él, volver a pedirlo daría un error.
  const { data: tournament, isLoading } = useTournament(role || checking ? current?.id : undefined)

  if (!current) {
    const label = pathname === CREATE_PATH ? "Crear torneo" : NAV.find((item) => isHere(pathname, item))?.label
    return <span aria-current="page" className="truncate text-sm font-medium text-admin-text">{label}</span>
  }

  const pages = pagesFor(tournament?.game, role)
  const page = pages.find((item) => item.segment === current.segment)

  return (
    <ol className="flex min-w-0 items-center gap-1.5 text-sm">
      <li className="hidden items-center gap-1.5 sm:flex">
        <Link to="/admin" className="rounded text-admin-muted transition-colors duration-150 hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent">
          Torneos
        </Link>
        <Divider />
      </li>
      <li className="flex min-w-0 items-center gap-1.5">
        {isLoading ? (
          <Skeleton className="h-4 w-32" />
        ) : (
          <Link
            to={tournamentHome({ _id: current.id, game: tournament?.game, myRole: role })}
            title={tournament?.name}
            className="truncate rounded text-admin-muted transition-colors duration-150 hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
          >
            {tournament?.name ?? "Torneo"}
          </Link>
        )}
        <Divider />
      </li>
      <li className="shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Sección: ${page?.label ?? "sin nombre"}. Cambiar de sección`}
              className="-ml-1 flex h-9 items-center gap-1 rounded-md px-2 font-medium text-admin-text transition-colors duration-150 hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent data-[state=open]:bg-admin-row md:h-8"
            >
              {page?.label ?? "Sección"}
              <ChevronDown className="h-3.5 w-3.5 text-admin-muted" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {pages.map((item) => {
              const here = item.segment === current.segment
              return (
                <DropdownMenuItem key={item.label} asChild>
                  <Link to={tournamentPath(current.id, item.segment)} aria-current={here ? "page" : undefined}>
                    <item.icon />
                    {item.label}
                    {here && <Check className="ml-auto" />}
                  </Link>
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    </ol>
  )
}

function PanelHeader() {
  const current = openTournament(useLocation().pathname)
  const label = current ? "Ver en el sitio" : "Ir al sitio"

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-admin-border px-3 md:px-4">
      <SidebarTrigger />
      <span className="mr-1 h-4 w-px shrink-0 bg-admin-border" aria-hidden />
      <nav aria-label="Ubicación" className="min-w-0 flex-1">
        <Trail />
      </nav>
      <Hint label={label} side="bottom">
        <Button asChild variant="ghost" size="sm" className="max-sm:w-9 max-sm:px-0">
          <Link to={current ? `/torneo/${current.id}` : "/"} aria-label={label}>
            <ExternalLink />
            <span className="max-sm:hidden">{label}</span>
          </Link>
        </Button>
      </Hint>
    </header>
  )
}

export default PanelHeader
