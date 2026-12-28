import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ClipboardCheck, TriangleAlert, Upload } from "lucide-react"
import type { MyMatch } from "@/app/api/result/result.types"
import EmptyState from "@/components/admin/EmptyState"
import FilterTabs from "@/components/admin/FilterTabs"
import PageHeader from "@/components/admin/PageHeader"
import PageLoading from "@/components/admin/PageLoading"
import StatusBadge from "@/components/admin/StatusBadge"
import { Button } from "@/components/ui/button"
import { useMyMatches } from "@/hooks/result"
import { formatDate } from "@/lib/date"
import { RESULT_STATUS } from "@/lib/status"
import MatchTeams from "./MatchTeams"
import ResultDialog from "./ResultDialog"
import ResultShots from "./ResultShots"

const NO_MATCHES: MyMatch[] = []

type Filter = "open" | "review" | "done"

const stageOf = (match: MyMatch): Filter => {
  if (match.winner) return "done"
  return match.report?.status === "pending" ? "review" : "open"
}

const EMPTY: Record<Filter, { title: string; text: string }> = {
  open: { title: "No tienes partidas por reportar", text: "Aparecen aquí cuando el organizador arma los versus de tu equipo." },
  review: { title: "Nada en revisión", text: "Los resultados que envíes esperan aquí hasta que el organizador los confirme." },
  done: { title: "Todavía no hay partidas terminadas", text: "Aquí queda el historial de tus versus." },
}

/** Por qué no se puede subir, cuando no es evidente. */
const waitingFor = (match: MyMatch) => {
  if (!match.teamOne || !match.teamTwo) return "Falta definir el rival."
  if (match.tournament.phase === "finished") return "El torneo ya terminó."
  return "El resultado lo sube quien está a cargo del equipo."
}

function MatchItem({ match, onReport }: { match: MyMatch; onReport: () => void }) {
  const { report } = match
  const stage = stageOf(match)
  const rejected = stage === "open" && report?.status === "rejected"
  // Un resultado rechazado no es el marcador del versus.
  const score = report && report.status !== "rejected" ? report.score : null

  return (
    <li className="space-y-3 border-b border-admin-border px-4 py-4 last:border-0">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="min-w-0 text-[13px] text-admin-muted">
          <Link to={`/torneo/${match.tournament._id}`} className="font-medium text-admin-text underline-offset-4 hover:underline">
            {match.tournament.name}
          </Link>
          {`. Ronda ${match.round}, ${formatDate(match.date)}`}
        </p>
        {report && (stage === "review" || rejected) && <StatusBadge status={RESULT_STATUS[report.status]} />}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 sm:w-80">
          <MatchTeams teamOne={match.teamOne} teamTwo={match.teamTwo} score={score} winner={match.winner} />
        </div>
        {stage === "open" &&
          (match.canReport ? (
            <Button type="button" onClick={onReport}>
              <Upload /> {rejected ? "Enviar de nuevo" : "Subir resultado"}
            </Button>
          ) : (
            <p className="text-[13px] text-admin-muted">{waitingFor(match)}</p>
          ))}
      </div>

      {rejected && report?.reason && <p className="text-[13px] text-admin-danger">Motivo del rechazo: {report.reason}</p>}
      {match.canReport && match.rivalReported && <p className="text-[13px] text-admin-muted">El rival ya envió su resultado.</p>}
      {report && !rejected && <ResultShots images={report.images} />}
    </li>
  )
}

function MyResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data = NO_MATCHES, isLoading, isError, refetch } = useMyMatches()
  const [filter, setFilter] = useState<Filter>("open")
  const [reporting, setReporting] = useState<MyMatch | null>(null)
  const [open, setOpen] = useState(false)

  const only = searchParams.get("torneo")
  const matches = only ? data.filter((match) => match.tournament._id === only) : data
  const visible = matches.filter((match) => stageOf(match) === filter)
  const count = (value: Filter) => matches.filter((match) => stageOf(match) === value).length

  return (
    <div className="pagina-corta space-y-5">
      <PageHeader title="Resultados" description="Sube el marcador y la captura de cada versus de tu equipo." />

      {isLoading ? (
        <PageLoading />
      ) : (
        <section aria-label="Versus de tus equipos" className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
          {isError ? (
            <EmptyState
              icon={TriangleAlert}
              title="No se pudieron cargar tus versus"
              text="Revisa tu conexión y vuelve a intentarlo."
              action={
                <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                  Reintentar
                </Button>
              }
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-admin-border px-4 py-2">
                <FilterTabs<Filter>
                  label="Filtrar versus"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: "open", label: "Por jugar", count: count("open") },
                    { value: "review", label: "En revisión", count: count("review") },
                    { value: "done", label: "Terminados", count: count("done") },
                  ]}
                />
                {only && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSearchParams({}, { replace: true })}>
                    Ver todos los torneos
                  </Button>
                )}
              </div>
              {visible.length === 0 ? (
                <EmptyState icon={ClipboardCheck} {...EMPTY[filter]} />
              ) : (
                <ul>
                  {visible.map((match) => (
                    <MatchItem
                      key={match._id}
                      match={match}
                      onReport={() => {
                        setReporting(match)
                        setOpen(true)
                      }}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      )}

      <ResultDialog match={reporting} open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

export default MyResultsPage
