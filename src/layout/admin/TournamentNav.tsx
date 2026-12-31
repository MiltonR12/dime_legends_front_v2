import { useEffect, useMemo, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Archive, ChevronRight, Search, UsersRound } from "lucide-react"
import type { MyTournament, TournamentPhase } from "@/app/api/tournament/tournament.types"
import { useMyTournaments, useTournamentSummary } from "@/hooks/tournament"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import { ROLE_INFO } from "@/lib/tournamentRoles"
import { openTournament, pagesFor, tournamentPath } from "./navigation"

/** A partir de esta cantidad hace falta buscar. */
const SEARCH_FROM = 7
const NO_TOURNAMENTS: MyTournament[] = []
const NOTHING = {}

const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()

function Thumb({ item, className }: { item: MyTournament; className?: string }) {
  return (
    <Avatar className={cn("h-5 w-5 rounded", className)}>
      <AvatarImage src={item.image || undefined} alt="" className="object-cover" />
      <AvatarFallback className="rounded text-[9px] font-semibold">{initials(item.name)}</AvatarFallback>
    </Avatar>
  )
}

function PendingCount({ value }: { value: number }) {
  if (value === 0) return null
  return (
    <span className="ml-auto shrink-0 rounded bg-admin-warning/15 px-1.5 text-[11px] font-semibold tabular-nums leading-5 text-admin-warning">
      {value}
      <span className="sr-only"> por validar</span>
    </span>
  )
}

const sharedAs = ({ myRole }: MyTournament) =>
  myRole && myRole !== "owner" ? `Tu rol: ${ROLE_INFO[myRole].label}` : "Compartido contigo"

/** Lo que espera respuesta en cada sección del torneo. */
type Pending = Record<string, number>

const totalOf = (pending: Pending) => Object.values(pending).reduce((sum, value) => sum + value, 0)

type ItemProps = {
  item: MyTournament
  pending: Pending
  shared: boolean
}

function CompactLinks({ item, pending }: Pick<ItemProps, "item" | "pending">) {
  const current = openTournament(useLocation().pathname)
  return (
    <>
      {pagesFor(item.game, item.myRole).map((page) => {
        const here = current?.id === item._id && current.segment === page.segment
        return (
          <DropdownMenuItem key={page.label} asChild className={here ? "bg-admin-row/60" : undefined}>
            <Link to={tournamentPath(item._id, page.segment)} aria-current={here ? "page" : undefined}>
              <page.icon />
              {page.label}
              <PendingCount value={pending[page.segment] ?? 0} />
            </Link>
          </DropdownMenuItem>
        )
      })}
    </>
  )
}

/** Menú contraído: el icono abre las secciones del torneo a un lado. */
function CompactItem({ item, pending }: ItemProps) {
  const total = totalOf(pending)
  const current = openTournament(useLocation().pathname)

  return (
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            tooltip={total ? `${item.name} · ${total} por validar` : item.name}
            isActive={current?.id === item._id}
            aria-label={item.name}
            className="relative"
          >
            <Thumb item={item} className="h-6 w-6" />
            {total > 0 && (
              <i className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-admin-warning ring-2 ring-admin-sidebar" aria-hidden />
            )}
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" sideOffset={10} className="w-52">
          <DropdownMenuLabel className="truncate">{item.name}</DropdownMenuLabel>
          <CompactLinks item={item} pending={pending} />
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

/** Menú abierto: la fila muestra u oculta las secciones del torneo. */
function FullItem({ item, pending, shared }: ItemProps) {
  const current = openTournament(useLocation().pathname)
  const active = current?.id === item._id
  const [open, setOpen] = useState(active)

  useEffect(() => {
    if (active) setOpen(true)
  }, [active])

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton className={cn(active && "font-medium text-admin-text")} title={shared ? `${item.name}. ${sharedAs(item)}` : item.name}>
            <Thumb item={item} />
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            {shared && (
              <>
                <UsersRound className="!size-3.5" aria-hidden />
                <span className="sr-only">{sharedAs(item)}</span>
              </>
            )}
            {!open && <PendingCount value={totalOf(pending)} />}
            <ChevronRight aria-hidden className={cn("shrink-0 text-admin-muted transition-transform duration-150", open && "rotate-90")} />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="ml-[17px] mr-0 gap-0.5 pl-2.5 pr-0">
            {pagesFor(item.game, item.myRole).map((page) => {
              const here = active && current?.segment === page.segment
              return (
                <SidebarMenuSubItem key={page.label}>
                  <SidebarMenuSubButton asChild isActive={here}>
                    <Link to={tournamentPath(item._id, page.segment)} aria-current={here ? "page" : undefined}>
                      <span>{page.label}</span>
                      <PendingCount value={pending[page.segment] ?? 0} />
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              )
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

function TournamentNav({ userId, organizer }: { userId: string; organizer: boolean }) {
  const { state, isMobile } = useSidebar()
  const { data: tournaments = NO_TOURNAMENTS, isLoading, isError } = useMyTournaments()
  const { data: summary } = useTournamentSummary(organizer || tournaments.length > 0)
  const current = openTournament(useLocation().pathname)
  const [query, setQuery] = useState("")
  const [showFinished, setShowFinished] = useState(false)
  const compact = state === "collapsed" && !isMobile
  const text = query.trim().toLowerCase()

  const { phases, pending } = useMemo(() => {
    const phases = new Map<string, TournamentPhase>()
    const pending = new Map<string, Pending>()
    for (const row of summary?.list ?? []) {
      phases.set(row._id, row.phase)
      pending.set(row._id, { equipos: 0, resultados: row.results })
    }
    for (const row of summary?.pending ?? []) {
      const counts = pending.get(row.tournamentId)
      if (counts) counts.equipos += 1
    }
    return { phases, pending }
  }, [summary])

  const found = text ? tournaments.filter((item) => item.name?.toLowerCase().includes(text)) : tournaments
  const isFinished = (item: MyTournament) => phases.get(item._id) === "finished"
  const live = found.filter((item) => !isFinished(item))
  const finished = found.filter(isFinished)
  const finishedOpen = showFinished || !!text || finished.some((item) => item._id === current?.id)

  const row = (item: MyTournament) => {
    const props = {
      item,
      pending: pending.get(item._id) ?? NOTHING,
      shared: !!item.createdBy && item.createdBy !== userId,
    }
    return compact ? <CompactItem key={item._id} {...props} /> : <FullItem key={item._id} {...props} />
  }

  // A quien solo juega no le hace falta esta lista.
  if (!organizer && tournaments.length === 0) return null

  if (compact) {
    return (
      <SidebarGroup>
        <SidebarMenu>
          {tournaments.filter((item) => !isFinished(item)).map(row)}
          {finished.length > 0 && (
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    tooltip="Torneos finalizados"
                    aria-label="Torneos finalizados"
                    isActive={finished.some((item) => item._id === current?.id)}
                  >
                    <Archive />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" sideOffset={10} className="w-60">
                  <DropdownMenuLabel>Finalizados</DropdownMenuLabel>
                  {finished.map((item) => (
                    <DropdownMenuSub key={item._id}>
                      <DropdownMenuSubTrigger>
                        <Thumb item={item} className="mr-2" />
                        <span className="truncate">{item.name}</span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                          <CompactLinks item={item} pending={pending.get(item._id) ?? NOTHING} />
                        </DropdownMenuSubContent>
                      </DropdownMenuPortal>
                    </DropdownMenuSub>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarGroup>
    )
  }

  return (
    <SidebarGroup className="min-h-0">
      <SidebarGroupLabel>
        Torneos
        {tournaments.length > 0 && <span className="ml-auto tabular-nums">{tournaments.length}</span>}
      </SidebarGroupLabel>

      {tournaments.length >= SEARCH_FROM && (
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-admin-muted" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar torneo"
            aria-label="Buscar entre tus torneos"
            className="buscador border-admin-border pl-8 md:h-8 md:text-[13px]"
          />
        </div>
      )}

      {isLoading ? (
        <SidebarMenu aria-hidden>
          {[0, 1, 2].map((n) => (
            <SidebarMenuSkeleton key={n} showIcon />
          ))}
        </SidebarMenu>
      ) : isError ? (
        <p className="px-2 py-2 text-[13px] text-admin-muted">No se pudieron cargar tus torneos.</p>
      ) : tournaments.length === 0 ? (
        <p className="px-2 py-2 text-[13px] leading-5 text-admin-muted">
          Aquí aparecen los torneos que creas o que te comparten.
        </p>
      ) : found.length === 0 ? (
        <p className="px-2 py-2 text-[13px] text-admin-muted">Ningún torneo se llama así.</p>
      ) : (
        <SidebarMenu className="gap-0.5">
          {live.map(row)}
          {finished.length > 0 && (
            <Collapsible asChild open={finishedOpen} onOpenChange={setShowFinished}>
              <li>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton size="sm" className="mt-1">
                    <ChevronRight className={cn("transition-transform duration-150", finishedOpen && "rotate-90")} />
                    <span className="flex-1">Finalizados</span>
                    <span className="tabular-nums">{finished.length}</span>
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenu className="gap-0.5">{finished.map(row)}</SidebarMenu>
                </CollapsibleContent>
              </li>
            </Collapsible>
          )}
        </SidebarMenu>
      )}
    </SidebarGroup>
  )
}

export default TournamentNav
