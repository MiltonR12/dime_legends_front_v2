import { useMemo } from "react"
import { Link } from "react-router-dom"
import { ClipboardCheck, MessageCircle, Trophy, TriangleAlert } from "lucide-react"
import type { OwnedTeam, TeamInscription } from "@/app/api/team/team.types"
import type { MyMatch } from "@/app/api/result/result.types"
import EmptyState from "@/components/admin/EmptyState"
import PageHeader from "@/components/admin/PageHeader"
import PageLoading from "@/components/admin/PageLoading"
import StatusBadge from "@/components/admin/StatusBadge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useMyMatches } from "@/hooks/result"
import { useMyTeams } from "@/hooks/team"
import { formatDate } from "@/lib/date"
import { PHASE, TEAM_STATUS } from "@/lib/status"

const NO_TEAMS: OwnedTeam[] = []
const NO_MATCHES: MyMatch[] = []

type Entry = TeamInscription & { team: OwnedTeam }

const phaseOf = ({ tournament }: Entry) => tournament.phase ?? "inscription"

/** Próximo versus del equipo, o cómo le fue si ya no le queda ninguno. */
const progressOf = ({ team }: Entry, matches: MyMatch[]) => {
  const own = matches.filter((match) => match.myTeams.includes(team._id))
  const next = own.find((match) => !match.winner)
  if (next) {
    const rival = next.teamOne?._id === team._id ? next.teamTwo : next.teamOne
    return `Próximo versus: contra ${rival?.name ?? "rival por definir"}, ${formatDate(next.date)}`
  }
  if (own.length === 0) return "Todavía sin versus"
  const wins = own.filter((match) => match.winner === team._id).length
  return `Ganó ${wins} de ${own.length} versus`
}

function PlayingItem({ entry, matches }: { entry: Entry; matches: MyMatch[] }) {
  const { tournament, team, status } = entry
  const own = matches.filter((match) => match.tournament._id === tournament._id)
  const toReport = own.some((match) => match.canReport && match.myTeams.includes(team._id))

  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-admin-border px-4 py-3 last:border-0">
      <Avatar className="h-12 w-12 rounded-md">
        <AvatarImage src={tournament.image || undefined} alt="" className="object-cover" />
        <AvatarFallback className="rounded-md">{tournament.name.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-[1_1_12rem]">
        <Link to={`/torneo/${tournament._id}`} className="block truncate text-sm font-medium text-admin-text underline-offset-4 hover:underline">
          {tournament.name}
        </Link>
        <p className="truncate text-[13px] text-admin-muted">
          {[`Juegas con ${team.name}`, tournament.game].filter(Boolean).join(". ")}
        </p>
        {status === "active" && <p className="text-[13px] text-admin-muted">{progressOf(entry, own)}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={PHASE[phaseOf(entry)]} />
        {status !== "active" && <StatusBadge status={TEAM_STATUS[status]} />}
        {entry.groupUrl && phaseOf(entry) !== "finished" && (
          <Button asChild size="sm" variant="outline">
            <a href={entry.groupUrl} target="_blank" rel="noreferrer">
              <MessageCircle /> Grupo de WhatsApp
            </a>
          </Button>
        )}
        {own.length > 0 && (
          <Button asChild size="sm" variant={toReport ? "default" : "outline"}>
            <Link to={`/admin/resultados?torneo=${tournament._id}`}>
              <ClipboardCheck /> {toReport ? "Subir resultado" : "Ver resultados"}
            </Link>
          </Button>
        )}
      </div>
    </li>
  )
}

function Group({ title, entries, matches }: { title: string; entries: Entry[]; matches: MyMatch[] }) {
  if (entries.length === 0) return null
  return (
    <section className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
      <h2 className="border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">{title}</h2>
      <ul>
        {entries.map((entry) => (
          <PlayingItem key={`${entry.team._id}-${entry.tournament._id}`} entry={entry} matches={matches} />
        ))}
      </ul>
    </section>
  )
}

/** Torneos donde juegan sus equipos. Los que administra están en el menú lateral. */
function PlayingPage() {
  const { data: teams = NO_TEAMS, isLoading, isError, refetch } = useMyTeams()
  const { data: matches = NO_MATCHES } = useMyMatches()
  const entries = useMemo(
    () => teams.flatMap((team) => (team.inscriptions ?? []).map((row): Entry => ({ ...row, team }))),
    [teams]
  )

  return (
    <div className="pagina-corta space-y-5">
      <PageHeader
        title="Torneos que juego"
        description="Los torneos donde están inscritos tus equipos."
        actions={
          <Button asChild>
            <Link to="/torneos">Buscar torneos</Link>
          </Button>
        }
      />
      {isLoading ? (
        <PageLoading />
      ) : isError || entries.length === 0 ? (
        <section className="rounded-lg border border-admin-border bg-admin-surface">
          {isError ? (
            <EmptyState
              icon={TriangleAlert}
              title="No se pudieron cargar tus torneos"
              text="Revisa tu conexión y vuelve a intentarlo."
              action={
                <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                  Reintentar
                </Button>
              }
            />
          ) : (
            <EmptyState icon={Trophy} title="Todavía no juegas ningún torneo" text="Inscribe a tu equipo en uno con inscripciones abiertas." />
          )}
        </section>
      ) : (
        <>
          <Group title="Participando" entries={entries.filter((entry) => phaseOf(entry) !== "finished")} matches={matches} />
          <Group title="Finalizados" entries={entries.filter((entry) => phaseOf(entry) === "finished")} matches={matches} />
        </>
      )}
    </div>
  )
}

export default PlayingPage
