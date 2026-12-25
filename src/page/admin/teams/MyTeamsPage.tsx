import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Pencil, Plus, TriangleAlert, UsersRound } from "lucide-react"
import type { OwnedTeam } from "@/app/api/team/team.types"
import EmptyState from "@/components/admin/EmptyState"
import FormPanel from "@/components/admin/FormPanel"
import PageHeader from "@/components/admin/PageHeader"
import StatusBadge from "@/components/admin/StatusBadge"
import TeamRosterForm from "@/components/form/TeamRosterForm"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useMyTeams } from "@/hooks/team"
import { TEAM_STATUS } from "@/lib/status"

const NO_TEAMS: OwnedTeam[] = []

function TeamItem({ team, onEdit }: { team: OwnedTeam; onEdit: () => void }) {
  const inscriptions = team.inscriptions ?? []

  return (
    <li className="border-b border-admin-border last:border-0">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <Avatar className="h-10 w-10 rounded-md">
          <AvatarImage src={team.image || undefined} alt="" className="object-cover" />
          <AvatarFallback className="rounded-md">{team.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-medium text-admin-text">{team.name}</h2>
          <p className="truncate text-[13px] text-admin-muted">
            {team.players.length} {team.players.length === 1 ? "jugador" : "jugadores"}. Capitán: {team.captain}
          </p>
        </div>
        <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
          <Button type="button" variant="ghost" size="sm" onClick={onEdit} aria-label={`Editar ${team.name}`}>
            <Pencil /> Editar
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/torneos">Inscribir en un torneo</Link>
          </Button>
        </div>
      </div>
      {inscriptions.length > 0 && (
        <ul className="space-y-1 px-4 pb-3 sm:pl-[4.25rem]">
          {inscriptions.map(({ tournament, status }) => (
            <li key={tournament._id} className="flex items-center justify-between gap-3 text-sm">
              <Link to={`/torneo/${tournament._id}`} className="truncate py-1 text-admin-text underline-offset-4 hover:underline">
                {tournament.name}
              </Link>
              <StatusBadge status={TEAM_STATUS[status]} />
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

function MyTeamsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const rawNext = searchParams.get("next")
  const next = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : null
  const { data: teams = NO_TEAMS, isLoading, isError, refetch } = useMyTeams()
  const [open, setOpen] = useState(searchParams.get("nuevo") === "1")
  // Se conserva al cerrar para que el título no cambie durante la salida.
  const [selected, setSelected] = useState<OwnedTeam | null>(null)

  const edit = (team: OwnedTeam | null) => {
    setSelected(team)
    setOpen(true)
  }

  const finish = () => {
    if (!selected && next) {
      navigate(next)
      return
    }
    setOpen(false)
  }

  return (
    <div className="pagina-corta space-y-5">
      <PageHeader
        title="Mis equipos"
        description="Arma tu equipo una vez e inscríbelo en los torneos que quieras."
        actions={
          <Button type="button" onClick={() => edit(null)}>
            <Plus /> Crear equipo
          </Button>
        }
      />

      <section aria-label="Equipos" className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
        {isLoading ? (
          <div role="status" aria-label="Cargando equipos" className="space-y-4 p-4">
            {[0, 1, 2].map((n) => (
              <div key={n} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10" />
                <Skeleton className="h-4 w-40" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={TriangleAlert}
            title="No se pudieron cargar tus equipos"
            text="Revisa tu conexión y vuelve a intentarlo."
            action={
              <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                Reintentar
              </Button>
            }
          />
        ) : teams.length === 0 ? (
          <EmptyState icon={UsersRound} title="Todavía no tienes un equipo" text="Crea uno con su logo y sus jugadores. Después lo inscribes sin volver a llenar los datos." />
        ) : (
          <ul>
            {teams.map((team) => (
              <TeamItem key={team._id} team={team} onEdit={() => edit(team)} />
            ))}
          </ul>
        )}
      </section>

      <FormPanel
        open={open}
        onOpenChange={setOpen}
        title={selected ? `Editar ${selected.name}` : "Crear equipo"}
        description="El capitán es tu cuenta."
      >
        <TeamRosterForm key={selected?._id ?? "nuevo"} team={selected} onDone={finish} />
      </FormPanel>
    </div>
  )
}

export default MyTeamsPage
