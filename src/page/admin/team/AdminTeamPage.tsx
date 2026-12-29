import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { createColumnHelper, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { ChevronRight, Copy, Receipt, UsersRound } from "lucide-react"
import type { Team } from "@/app/api/team/team.types"
import DataTable from "@/components/admin/DataTable"
import EmptyState from "@/components/admin/EmptyState"
import FilterTabs from "@/components/admin/FilterTabs"
import Metrics from "@/components/admin/Metrics"
import ModalCreateTeam from "@/components/admin/ModalCreateTeam"
import ModalEditTeam from "@/components/admin/ModalEditTeam"
import ModalImportTeams from "@/components/admin/ModalImportTeams"
import PageHeader from "@/components/admin/PageHeader"
import SearchInput from "@/components/admin/SearchInput"
import MenuTable from "@/components/menu/MenuTable"
import ModalDelete from "@/components/modals/ModalDelete"
import SelectStatusTeam from "@/components/select/SelectStatusTeam"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Hint } from "@/components/ui/tooltip"
import { useDeleteTeam, useTeamsByTournament } from "@/hooks/team"
import { useTournamentRole } from "@/hooks/staff"
import { useTournament } from "@/hooks/tournament"
import { tournamentPath } from "@/layout/admin/navigation"
import { CustomToast } from "@/lib/handleToast"
import { isPlayerId, usesPlayerIds } from "@/lib/mlbbId"
import { canDo } from "@/lib/tournamentRoles"
import { cn } from "@/lib/utils"

const columnHelper = createColumnHelper<Team>()
const NO_TEAMS: Team[] = []

type Filter = "all" | "pending" | "active" | "inactive"
type Action = { kind: "edit" | "delete" | "voucher"; team: Team }

const shortDate = (value: string) =>
  new Date(value).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })

const copyPhone = (phone: string) =>
  navigator.clipboard
    .writeText(phone)
    .then(() => CustomToast.info("Teléfono copiado"))
    .catch(() => CustomToast.error("No se pudo copiar el teléfono"))

const copyIds = (ids: string[]) =>
  navigator.clipboard
    .writeText(ids.join("\n"))
    .then(() => CustomToast.info("ID copiados"))
    .catch(() => CustomToast.error("No se pudieron copiar los ID"))

function TeamDetail({ team }: { team: Team }) {
  const ids = team.playerIds ?? []
  // Un equipo puede tener nombres y haberse inscrito con los ID: se ven las dos listas.
  const names = team.players?.filter((player) => !isPlayerId(player)) ?? []
  return (
    <div className="space-y-3 pl-0 sm:pl-10">
      <p className="text-[13px] text-admin-muted lg:hidden">
        Capitán: <span className="text-admin-text">{team.captain}</span>
        {team.phone && (
          <>
            {" · "}
            <button type="button" onClick={() => copyPhone(team.phone)} className="tabular-nums text-admin-text underline-offset-4 hover:underline">
              {team.phone}
            </button>
          </>
        )}
      </p>
      {ids.length > 0 && (
        <div>
          <div className="mb-1 flex items-center gap-2">
            <h3 className="text-[13px] text-admin-muted">ID de Mobile Legends (servidor)</h3>
            <Button type="button" variant="ghost" size="sm" onClick={() => copyIds(ids)}>
              <Copy /> Copiar todos
            </Button>
          </div>
          <ol className="grid gap-x-6 gap-y-1 text-sm tabular-nums sm:grid-cols-2 lg:grid-cols-3">
            {ids.map((id, index) => (
              <li key={id} className="flex gap-2.5">
                <span className="w-5 shrink-0 text-right text-admin-muted">{index + 1}</span>
                <span className="min-w-0">
                  {team.playerNames?.[id] && <span className="block truncate font-medium">{team.playerNames[id]}</span>}
                  <span className={cn("select-all", team.playerNames?.[id] && "text-admin-muted")}>{id}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {ids.length > 0 && names.length === 0 ? null : team.players?.length ? (
        <ol className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {team.players.map((player, index) => (
            <li key={`${player}-${index}`} className="flex gap-2.5">
              <span className="w-5 shrink-0 text-right tabular-nums text-admin-muted">{index + 1}</span>
              <span className="min-w-0 break-words">{player}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-admin-muted">No hay jugadores registrados.</p>
      )}
    </div>
  )
}

function AdminTeamPage() {
  const { id = "" } = useParams()
  const { data: teams = NO_TEAMS, isLoading, isError, refetch } = useTeamsByTournament(id)
  const { data: tournament } = useTournament(id)
  const { role } = useTournamentRole(id)
  const { mutateAsync: deleteTeam, isPending: deleting } = useDeleteTeam()
  const [expanded, setExpanded] = useState("")
  const [action, setAction] = useState<Action | null>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [search, setSearch] = useState("")

  // El servidor solo acepta equipos nuevos mientras el torneo está en inscripción.
  const withIds = usesPlayerIds(tournament?.game)
  const closed = !!tournament?.phase && tournament.phase !== "inscription"
  const count = (status: string) => teams.filter((team) => team.status === status).length
  const max = tournament?.config?.maxTeams ?? 0
  const full = !closed && max > 0 && teams.length - count("inactive") >= max
  const pending = count("pending")
  const players = teams.reduce((total, team) => total + (team.players?.length || 0), 0)

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase()
    return teams.filter(
      (team) =>
        (filter === "all" || team.status === filter) &&
        (!text || [team.name, team.captain, team.phone].some((value) => value?.toLowerCase().includes(text)))
    )
  }, [teams, filter, search])

  const columns = [
    columnHelper.accessor("name", {
      header: "Equipo",
      cell: ({ row: { original: team } }) => {
        const open = expanded === team._id
        return (
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${open ? "Ocultar" : "Ver"} jugadores de ${team.name}`}
            onClick={() => setExpanded(open ? "" : team._id)}
            className="-ml-1.5 flex min-w-0 items-center gap-2.5 rounded-md py-1 pl-1 pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
          >
            <ChevronRight className={cn("h-4 w-4 shrink-0 text-admin-muted transition-transform duration-150", open && "rotate-90")} />
            <Avatar className="h-8 w-8 rounded-md">
              <AvatarImage src={team.image || undefined} alt="" className="object-cover" />
              <AvatarFallback className="rounded-md">{team.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="min-w-0">
              <span className="line-clamp-2 break-words font-medium leading-5">{team.name}</span>
              <span className="block text-xs text-admin-muted">
                {team.players?.length || 0} {team.players?.length === 1 ? "jugador" : "jugadores"}
              </span>
            </span>
          </button>
        )
      },
    }),
    columnHelper.accessor("captain", { header: "Capitán" }),
    columnHelper.accessor("phone", {
      header: "Teléfono",
      cell: (info) => {
        const phone = info.getValue()
        if (!phone) return <span className="text-admin-muted">Sin dato</span>
        return (
          <Hint label="Copiar">
            <Button type="button" variant="ghost" size="sm" onClick={() => copyPhone(phone)} className="-ml-2.5 font-normal tabular-nums text-admin-text">
              {phone}
              <Copy className="text-admin-muted" />
            </Button>
          </Hint>
        )
      },
    }),
    columnHelper.accessor("createdAt", {
      header: "Registro",
      cell: (info) => <span className="whitespace-nowrap text-admin-muted">{shortDate(info.getValue())}</span>,
    }),
    columnHelper.accessor("status", {
      header: "Estado",
      cell: ({ row: { original: team } }) => (
        <SelectStatusTeam _id={team._id} tournament={id} defaultValue={team.status} teamName={team.name} />
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row: { original: team } }) => (
        <div className="flex justify-end">
          <MenuTable
            label={team.name}
            onEdit={() => setAction({ kind: "edit", team })}
            onDelete={() => setAction({ kind: "delete", team })}
            options={team.voucher ? [{ text: "Ver comprobante", icon: Receipt, onClick: () => setAction({ kind: "voucher", team }) }] : []}
          />
        </div>
      ),
    }),
  ]

  const table = useReactTable({
    data: visible,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (team) => team._id,
  })

  const remove = (team: Team) =>
    deleteTeam({ id: team._id, tournament: id })
      .then(() => {
        setAction(null)
        CustomToast.success(`${team.name} ya no está en el torneo`)
      })
      .catch(() => undefined)

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Equipos"
        description={
          closed || full ? (
            <>
              {closed ? "Las inscripciones están cerradas." : `El torneo está lleno (${max} de ${max}).`} Para añadir equipos,{" "}
              {role && !canDo(role, "manage") ? (
                `pide a quien administra el torneo que ${closed ? "cambie la fase" : "suba el máximo"}`
              ) : (
                <>
                  {closed ? "cambia la fase" : "sube el máximo"} en{" "}
                  <Link to={tournamentPath(id)} className="text-admin-accent-text underline-offset-4 hover:underline">
                    Información
                  </Link>
                </>
              )}
              .
            </>
          ) : (
            "Revisa las inscripciones y decide quién juega."
          )
        }
        actions={
          <>
            <ModalImportTeams id={id} disabled={closed || full} withIds={withIds} />
            <ModalCreateTeam id={id} disabled={closed || full} withIds={withIds} />
          </>
        }
      />

      <Metrics
        loading={isLoading}
        error={isError}
        items={[
          { label: "Equipos", value: teams.length },
          { label: "Aceptados", value: count("active") },
          { label: "Por validar", value: pending, attention: true },
          { label: "Jugadores", value: players },
        ]}
      />

      <DataTable
        table={table}
        label="Equipos del torneo"
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        columnClass={{ captain: "hidden lg:table-cell", phone: "hidden lg:table-cell", createdAt: "hidden xl:table-cell" }}
        renderDetail={({ original }) => (original._id === expanded ? <TeamDetail team={original} /> : null)}
        toolbar={
          <>
            <SearchInput value={search} onChange={setSearch} placeholder="Buscar equipo, capitán o teléfono" />
            <div className="min-w-0 sm:ml-auto">
              <FilterTabs<Filter>
                label="Filtrar por estado"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "all", label: "Todos", count: teams.length },
                  { value: "pending", label: "Pendientes", count: pending },
                  { value: "active", label: "Aceptados", count: count("active") },
                  { value: "inactive", label: "Rechazados", count: count("inactive") },
                ]}
              />
            </div>
          </>
        }
        empty={
          teams.length === 0 ? (
            <EmptyState icon={UsersRound} title="Todavía no hay equipos" text="Aparecen aquí cuando se inscriben. También puedes crearlos o importarlos desde un Excel." />
          ) : (
            <EmptyState
              icon={UsersRound}
              title="Ningún equipo coincide"
              text="Prueba con otro nombre o quita el filtro."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch("")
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

      {action?.kind === "edit" && (
        <ModalEditTeam data={action.team} isOpen setIsOpen={(open) => !open && setAction(null)} />
      )}
      <ModalDelete
        isOpen={action?.kind === "delete"}
        onClose={() => setAction(null)}
        onSuccess={() => action && remove(action.team)}
        pending={deleting}
        title={`¿Eliminar a ${action?.team.name ?? "este equipo"}?`}
        description="Se borra su inscripción en este torneo y no se puede deshacer. Si ya tenía versus, revísalos después. Para dejarlo fuera sin borrarlo, cambia su estado a Rechazado."
        confirmLabel="Eliminar equipo"
      />
      <Dialog open={action?.kind === "voucher"} onOpenChange={(open) => !open && setAction(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Comprobante de pago</DialogTitle>
            <DialogDescription>{action?.team.name}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            {action?.team.voucher && (
              <a href={action.team.voucher} target="_blank" rel="noreferrer" title="Abrir en grande">
                <img src={action.team.voucher} alt={`Comprobante de ${action.team.name}`} className="w-full rounded-md" />
              </a>
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminTeamPage
