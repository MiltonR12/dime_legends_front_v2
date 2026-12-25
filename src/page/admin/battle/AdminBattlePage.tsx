import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { createColumnHelper, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { isThisWeek, isToday } from "date-fns"
import { GitBranch, Swords, Trophy } from "lucide-react"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { Team } from "@/app/api/team/team.types"
import DataTable from "@/components/admin/DataTable"
import EmptyState from "@/components/admin/EmptyState"
import FilterTabs from "@/components/admin/FilterTabs"
import Metrics from "@/components/admin/Metrics"
import PageHeader from "@/components/admin/PageHeader"
import SearchInput from "@/components/admin/SearchInput"
import MenuTable from "@/components/menu/MenuTable"
import CreateBattleModal from "@/components/modals/CreateBattleModal"
import ModalDelete from "@/components/modals/ModalDelete"
import ModalShowVersus from "@/components/modals/ModalShowVersus"
import ShowTeamModal from "@/components/modals/ShowTeamModal"
import UpdateBattleDialog from "@/components/modals/UpdateBattleDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useBattles, useDeleteBattle } from "@/hooks/battle"
import { useTeamsByTournament } from "@/hooks/team"
import { tournamentPath } from "@/layout/admin/navigation"
import { formatDate } from "@/lib/date"
import { CustomToast } from "@/lib/handleToast"

const columnHelper = createColumnHelper<TBattle>()
const NO_BATTLES: TBattle[] = []
const NO_TEAMS: Team[] = []
const WEEK = { weekStartsOn: 1 } as const

type Filter = "all" | "open" | "today" | "week"
type Action = { kind: "edit" | "delete"; battle: TBattle }

const MATCHES: Record<Filter, (battle: TBattle) => boolean> = {
  all: () => true,
  open: (battle) => !battle.winner,
  today: (battle) => isToday(new Date(battle.date)),
  week: (battle) => isThisWeek(new Date(battle.date), WEEK),
}

const nameOf = (battle?: TBattle) =>
  battle ? `${battle.teamOne?.name ?? "Por definir"} contra ${battle.teamTwo?.name ?? "por definir"}` : ""

function Side({ battle, side }: { battle: TBattle; side: "teamOne" | "teamTwo" }) {
  const team = battle[side]
  const won = !!team && battle.winner === team._id
  return (
    <div className="flex min-w-0 items-center gap-2">
      <ShowTeamModal team={team} />
      {won && (
        <span title="Ganador">
          <Trophy className="h-3.5 w-3.5 shrink-0 text-admin-success" aria-hidden />
          <span className="sr-only">Ganador</span>
        </span>
      )}
    </div>
  )
}

function AdminBattlePage() {
  const { id = "" } = useParams()
  const { data: battles = NO_BATTLES, isLoading, isError, refetch } = useBattles(id)
  const { data: teams = NO_TEAMS } = useTeamsByTournament(id)
  const { mutate: removeBattle, isPending: deleting } = useDeleteBattle()
  const [action, setAction] = useState<Action | null>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase()
    return battles.filter(
      (battle) =>
        MATCHES[filter](battle) &&
        (!text || [battle.teamOne?.name, battle.teamTwo?.name].some((name) => name?.toLowerCase().includes(text)))
    )
  }, [battles, filter, query])

  const count = (value: Filter) => battles.filter(MATCHES[value]).length

  const columns = [
    columnHelper.accessor("round", {
      header: "Ronda",
      cell: ({ row: { original } }) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="tabular-nums">{original.round}</span>
          <Badge variant="secondary">{original.group === "B" ? "Perdedores" : "Ganadores"}</Badge>
        </div>
      ),
    }),
    columnHelper.accessor("teamOne", {
      header: () => (
        <>
          <span className="sm:hidden">Versus</span>
          <span className="hidden sm:inline">Equipo 1</span>
        </>
      ),
      // En el celular los dos equipos y la fecha van juntos, para no desplazar la tabla de lado.
      cell: ({ row: { original } }) => (
        <>
          <Side battle={original} side="teamOne" />
          <div className="space-y-0.5 sm:hidden">
            <Side battle={original} side="teamTwo" />
            <p className="text-xs text-admin-muted first-letter:uppercase">{formatDate(original.date)}</p>
          </div>
        </>
      ),
    }),
    columnHelper.accessor("teamTwo", { header: "Equipo 2", cell: ({ row }) => <Side battle={row.original} side="teamTwo" /> }),
    columnHelper.accessor("date", {
      header: "Fecha",
      cell: (info) => (
        <span className="inline-block whitespace-nowrap tabular-nums text-admin-muted first-letter:uppercase">{formatDate(info.getValue())}</span>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row: { original } }) => (
        <div className="flex justify-end gap-1">
          <ModalShowVersus battle={original} />
          <MenuTable
            label={nameOf(original)}
            onEdit={() => setAction({ kind: "edit", battle: original })}
            onDelete={() => setAction({ kind: "delete", battle: original })}
          />
        </div>
      ),
    }),
  ]

  const table = useReactTable({
    data: visible,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (battle) => battle._id,
  })

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Versus"
        description="Quién juega contra quién y cuándo."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={tournamentPath(id, "bracket")}>
                <GitBranch /> Abrir bracket
              </Link>
            </Button>
            <CreateBattleModal />
          </>
        }
      />

      <Metrics
        loading={isLoading}
        error={isError}
        items={[
          { label: "Versus", value: battles.length },
          { label: "Sin resultado", value: count("open") },
          { label: "Esta semana", value: count("week") },
          { label: "Equipos disponibles", value: teams.filter((team) => team.status !== "inactive").length },
        ]}
      />

      <DataTable
        table={table}
        label="Versus del torneo"
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        columnClass={{ round: "hidden xl:table-cell", teamTwo: "hidden sm:table-cell", date: "hidden sm:table-cell" }}
        toolbar={
          <>
            <SearchInput value={query} onChange={setQuery} placeholder="Buscar por equipo" />
            <div className="min-w-0 sm:ml-auto">
              <FilterTabs<Filter>
                label="Filtrar versus"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "all", label: "Todos", count: battles.length },
                  { value: "open", label: "Sin resultado", count: count("open") },
                  { value: "today", label: "Hoy", count: count("today") },
                  { value: "week", label: "Esta semana", count: count("week") },
                ]}
              />
            </div>
          </>
        }
        empty={
          battles.length === 0 ? (
            <EmptyState
              icon={Swords}
              title="Todavía no hay versus"
              text="Créalos uno a uno aquí, o genera la llave completa desde el bracket."
              action={
                <Button asChild variant="outline" size="sm">
                  <Link to={tournamentPath(id, "bracket")}>Ir al bracket</Link>
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Swords}
              title="Ningún versus coincide"
              text="Prueba con otro equipo o quita el filtro."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("")
                    setFilter("all")
                  }}
                >
                  Ver todos
                </Button>
              }
            />
          )
        }
      />

      {action?.kind === "edit" && <UpdateBattleDialog battle={action.battle} isOpen onClose={() => setAction(null)} />}
      <ModalDelete
        isOpen={action?.kind === "delete"}
        onClose={() => setAction(null)}
        pending={deleting}
        onSuccess={() =>
          action &&
          removeBattle(action.battle._id, {
            onSuccess: () => {
              setAction(null)
              CustomToast.success("Versus eliminado")
            },
          })
        }
        title="¿Eliminar este versus?"
        description={
          <>
            <span className="font-medium text-admin-text">{nameOf(action?.battle)}</span>. Se quita también del bracket y no se puede deshacer.
          </>
        }
        confirmLabel="Eliminar versus"
      />
    </div>
  )
}

export default AdminBattlePage
