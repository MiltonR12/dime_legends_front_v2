import { useMemo, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { createColumnHelper, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { CalendarDays, CircleCheck, Plus, TriangleAlert, Trophy } from "lucide-react"
import type { SummaryTournament, TournamentPhase, TournamentSummary } from "@/app/api/tournament/tournament.types"
import DataTable from "@/components/admin/DataTable"
import EmptyState from "@/components/admin/EmptyState"
import FilterTabs from "@/components/admin/FilterTabs"
import Metrics from "@/components/admin/Metrics"
import PageHeader from "@/components/admin/PageHeader"
import StatusBadge from "@/components/admin/StatusBadge"
import { Button } from "@/components/ui/button"
import { useTournamentSummary } from "@/hooks/tournament"
import { CREATE_PATH, tournamentHome, tournamentPath } from "@/layout/admin/navigation"
import { formatDate } from "@/lib/date"
import { PHASE, PHASES } from "@/lib/status"
import { ROLE_INFO } from "@/lib/tournamentRoles"
import HelpingTournaments from "./HelpingTournaments"
import ReceivedInvites from "./ReceivedInvites"

const columnHelper = createColumnHelper<SummaryTournament>()
const NO_ROWS: SummaryTournament[] = []
const SIDE_LIMIT = 5

type Filter = "all" | TournamentPhase

const columns = [
  columnHelper.accessor("name", {
    header: "Torneo",
    cell: ({ row: { original } }) => (
      <div className="min-w-0">
        <Link
          to={tournamentHome(original)}
          className="line-clamp-2 break-words font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
        >
          {original.name}
        </Link>
        <span className="block text-xs text-admin-muted">
          {original.game}
          {original.myRole && original.myRole !== "owner" && `. Tu rol: ${ROLE_INFO[original.myRole].label}`}
        </span>
      </div>
    ),
  }),
  columnHelper.accessor("phase", { header: "Fase", cell: (info) => <StatusBadge status={PHASE[info.getValue()]} /> }),
  columnHelper.accessor("accepted", {
    header: "Aceptados",
    cell: (info) => <span className="tabular-nums">{info.getValue()}</span>,
  }),
  columnHelper.accessor("dateStart", {
    header: "Inicio",
    cell: (info) => <span className="inline-block whitespace-nowrap text-admin-muted first-letter:uppercase">{formatDate(info.getValue(), "short", "day")}</span>,
  }),
]

function SidePanel({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
      <h2 className="flex items-center justify-between border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">
        {title}
        {!!count && <span className="font-normal tabular-nums text-admin-warning">{count}</span>}
      </h2>
      {children}
    </section>
  )
}

const rowClass =
  "flex items-center justify-between gap-3 border-b border-admin-border px-4 py-2.5 transition-colors duration-100 last:border-0 hover:bg-admin-row/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"

function Pending({ pending }: { pending: TournamentSummary["pending"] }) {
  return (
    <SidePanel title="Por validar" count={pending.length}>
      {pending.length === 0 ? (
        <p className="flex items-center gap-2 px-4 py-4 text-sm text-admin-muted">
          <CircleCheck className="h-4 w-4 text-admin-success" aria-hidden /> Estás al día.
        </p>
      ) : (
        <>
          {pending.slice(0, SIDE_LIMIT).map((item) => (
            <Link key={`${item.tournamentId}-${item.teamId}`} to={tournamentPath(item.tournamentId, "equipos")} className={rowClass}>
              <span className="min-w-0">
                <span className="block truncate text-sm text-admin-text">{item.team}</span>
                <span className="block truncate text-xs text-admin-muted">{item.tournament}</span>
              </span>
              <span className="shrink-0 text-[13px] text-admin-accent-text">Revisar</span>
            </Link>
          ))}
          {pending.length > SIDE_LIMIT && (
            <p className="px-4 py-2.5 text-[13px] text-admin-muted">Y {pending.length - SIDE_LIMIT} más.</p>
          )}
        </>
      )}
    </SidePanel>
  )
}

function Upcoming({ items }: { items: SummaryTournament[] }) {
  const now = Date.now()
  const next = items.filter((item) => new Date(item.dateStart).getTime() >= now).slice(0, SIDE_LIMIT)

  return (
    <SidePanel title="Próximas fechas">
      {next.length === 0 ? (
        <p className="flex items-center gap-2 px-4 py-4 text-sm text-admin-muted">
          <CalendarDays className="h-4 w-4" aria-hidden /> No hay fechas por delante.
        </p>
      ) : (
        next.map((item) => (
          <Link key={item._id} to={tournamentHome(item)} className={rowClass}>
            <span className="min-w-0 truncate text-sm text-admin-text">{item.name}</span>
            <span className="inline-block shrink-0 text-[13px] text-admin-muted first-letter:uppercase">{formatDate(item.dateStart, "short", "day")}</span>
          </Link>
        ))
      )}
    </SidePanel>
  )
}

function OrganizerDashboard() {
  const { data, isLoading, isError, refetch } = useTournamentSummary()
  const [filter, setFilter] = useState<Filter>("all")
  const list = data?.list ?? NO_ROWS
  const rows = useMemo(() => (filter === "all" ? list : list.filter((item) => item.phase === filter)), [list, filter])

  const table = useReactTable({ data: rows, columns, getCoreRowModel: getCoreRowModel(), getRowId: (row) => row._id })

  if (isError) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="No se pudo cargar el resumen"
        text="Revisa tu conexión y vuelve a intentarlo."
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            Reintentar
          </Button>
        }
      />
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Resumen"
        description="Cómo van tus torneos y qué falta revisar."
        actions={
          // En pantallas grandes ya está fijo en el menú.
          <Button asChild className="md:hidden">
            <Link to={CREATE_PATH}>
              <Plus /> Crear torneo
            </Link>
          </Button>
        }
      />

      <ReceivedInvites />

      <Metrics
        loading={isLoading}
        items={[
          { label: "En inscripción", value: data?.inscription ?? 0 },
          { label: "En curso", value: data?.running ?? 0 },
          { label: "Equipos aceptados", value: data?.acceptedTeams ?? 0 },
          { label: "Por validar", value: data?.pending.length ?? 0, attention: true },
        ]}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <DataTable
          table={table}
          label="Tus torneos"
          loading={isLoading}
          columnClass={{ accepted: "hidden sm:table-cell", dateStart: "hidden md:table-cell" }}
          toolbar={
            <FilterTabs<Filter>
              label="Filtrar por fase"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "Todos", count: list.length },
                ...PHASES.map((phase) => ({
                  value: phase,
                  label: PHASE[phase].label,
                  count: list.filter((item) => item.phase === phase).length,
                })),
              ]}
            />
          }
          empty={
            list.length === 0 ? (
              <EmptyState
                icon={Trophy}
                title="Todavía no tienes torneos"
                text="Crea el primero: solo hace falta el nombre, el juego, la fecha y una imagen."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to={CREATE_PATH}>Crear torneo</Link>
                  </Button>
                }
              />
            ) : (
              <EmptyState icon={Trophy} title="No hay torneos en esta fase" />
            )
          }
        />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
          <Pending pending={data?.pending ?? []} />
          <Upcoming items={data?.upcoming ?? NO_ROWS} />
          <HelpingTournaments />
        </div>
      </div>
    </div>
  )
}

export default OrganizerDashboard
