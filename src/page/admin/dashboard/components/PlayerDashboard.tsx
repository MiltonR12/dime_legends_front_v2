import { Link } from "react-router-dom"
import { ArrowRight, CalendarSearch, TriangleAlert, UsersRound } from "lucide-react"
import type { OwnedTeam } from "@/app/api/team/team.types"
import EmptyState from "@/components/admin/EmptyState"
import Metrics from "@/components/admin/Metrics"
import PageHeader from "@/components/admin/PageHeader"
import StatusBadge from "@/components/admin/StatusBadge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/hooks/auth"
import { useMyTeams } from "@/hooks/team"
import { pageReview } from "@/lib/roles"
import { REVIEW, TEAM_STATUS } from "@/lib/status"
import HelpingTournaments from "./HelpingTournaments"
import ReceivedInvites from "./ReceivedInvites"

const NO_TEAMS: OwnedTeam[] = []

const ORGANIZER_COPY = {
  none: { text: "¿Organizas torneos? Pide tu página y, cuando se apruebe, podrás publicarlos.", action: "Pedir página" },
  pending: { text: "Tu solicitud está en revisión. Cuando se apruebe podrás crear torneos desde aquí.", action: "Ver solicitud" },
  rejected: { text: "Tu solicitud fue rechazada. Corrige los datos y vuelve a enviarla.", action: "Corregir solicitud" },
  approved: { text: "Tu página está aprobada.", action: "Ver página" },
}

function PlayerDashboard() {
  const { user } = useAuth()
  const { data: teams = NO_TEAMS, isLoading, isError, refetch } = useMyTeams()
  const inscriptions = teams.flatMap((team) => (team.inscriptions ?? []).map((row) => ({ ...row, team })))
  const review = pageReview(user)
  const organizer = ORGANIZER_COPY[review ?? "none"]

  return (
    <div className="pagina-corta space-y-5">
      <PageHeader
        title="Resumen"
        description="Tus inscripciones y tus equipos."
        actions={
          <Button asChild>
            <Link to="/torneos">Buscar torneos</Link>
          </Button>
        }
      />

      <ReceivedInvites />
      <HelpingTournaments />

      {isError ? (
        <section className="rounded-lg border border-admin-border bg-admin-surface">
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
        </section>
      ) : (
        <>
          <Metrics
            loading={isLoading}
            items={[
              { label: "Equipos", value: teams.length },
              { label: "Aceptados en torneos", value: inscriptions.filter((row) => row.status === "active").length },
              { label: "En espera", value: inscriptions.filter((row) => row.status === "pending").length },
            ]}
          />

          <section className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
            <h2 className="border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">Mis inscripciones</h2>
            {isLoading ? (
              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ) : teams.length === 0 ? (
              <EmptyState
                icon={UsersRound}
                title="Empieza por crear tu equipo"
                text="Con el equipo listo te inscribes en cualquier torneo en un par de pasos."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to="/admin/equipos?nuevo=1">Crear equipo</Link>
                  </Button>
                }
              />
            ) : inscriptions.length === 0 ? (
              <EmptyState icon={CalendarSearch} title="Tus equipos no están en ningún torneo" text="Elige uno con inscripciones abiertas." />
            ) : (
              <ul>
                {inscriptions.map((row) => (
                  <li key={`${row.team._id}-${row.tournament._id}`} className="border-b border-admin-border last:border-0">
                    <Link
                      to={`/torneo/${row.tournament._id}`}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors duration-100 hover:bg-admin-row/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-admin-text">{row.tournament.name}</span>
                        <span className="block truncate text-xs text-admin-muted">{row.team.name}</span>
                      </span>
                      <StatusBadge status={TEAM_STATUS[row.status]} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <section className="flex flex-col gap-3 rounded-lg border border-admin-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          {review && <StatusBadge status={REVIEW[review]} />}
          <p className="text-sm text-admin-muted">{organizer.text}</p>
        </div>
        <Button asChild variant="outline" size="sm" className="self-start sm:self-center">
          <Link to="/admin/organizador">
            {organizer.action} <ArrowRight />
          </Link>
        </Button>
      </section>
    </div>
  )
}

export default PlayerDashboard
