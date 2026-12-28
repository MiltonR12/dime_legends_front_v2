import { useState } from "react"
import { Formik } from "formik"
import { useParams } from "react-router-dom"
import { Check, ClipboardCheck, Swords, TriangleAlert, X } from "lucide-react"
import * as Yup from "yup"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { TournamentResult } from "@/app/api/result/result.types"
import EmptyState from "@/components/admin/EmptyState"
import FilterTabs from "@/components/admin/FilterTabs"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import PageHeader from "@/components/admin/PageHeader"
import PageLoading from "@/components/admin/PageLoading"
import StatusBadge from "@/components/admin/StatusBadge"
import PanelTextArea from "@/components/input/PanelTextArea"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { useBattles } from "@/hooks/battle"
import { useReviewResult, useTournamentResults } from "@/hooks/result"
import { formatDate } from "@/lib/date"
import { CustomToast } from "@/lib/handleToast"
import { RESULT_STATUS } from "@/lib/status"
import MatchTeams from "./MatchTeams"
import ResultDialog from "./ResultDialog"
import ResultShots from "./ResultShots"

const NO_RESULTS: TournamentResult[] = []
const NO_BATTLES: TBattle[] = []

type Filter = "pending" | "missing" | "reviewed"

const rejectSchema = Yup.object({
  reason: Yup.string().trim().min(3, "Explica por qué lo rechazas").max(300, "Usa hasta 300 letras").required("Explica por qué lo rechazas"),
})

const winnerName = (result: TournamentResult) =>
  (result.winner === result.teamOne?._id ? result.teamOne : result.teamTwo)?.name ?? "El ganador"

type ItemProps = {
  result: TournamentResult
  /** El otro equipo dice que ganó alguien distinto. */
  disputed: boolean
  onApprove: () => void
  onReject: () => void
}

function ResultItem({ result, disputed, onApprove, onReject }: ItemProps) {
  const pending = result.status === "pending"
  const person = result.createdBy ? `${result.createdBy.firstName} ${result.createdBy.lastName}`.trim() : ""
  const sender = result.team ? `Lo envió ${result.team.name}` : `Lo registró ${person || "el torneo"}`

  return (
    <li className="space-y-3 border-b border-admin-border px-4 py-4 last:border-0">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="text-[13px] text-admin-muted">
          {result.battle && `Ronda ${result.battle.round}. `}
          {sender}, {formatDate(result.createdAt)}
        </p>
        <StatusBadge status={RESULT_STATUS[result.status]} />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 sm:w-80">
          <MatchTeams teamOne={result.teamOne} teamTwo={result.teamTwo} score={result.score} winner={result.winner} />
        </div>
        {pending && (
          <div className="flex gap-2 max-sm:[&>*]:flex-1">
            <Button type="button" variant="outline" onClick={onReject}>
              <X /> Rechazar
            </Button>
            <Button type="button" onClick={onApprove}>
              <Check /> Confirmar
            </Button>
          </div>
        )}
      </div>
      {pending && disputed && (
        <p className="flex items-center gap-1.5 text-[13px] text-admin-warning">
          <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden /> Los dos equipos enviaron ganadores distintos. Compara las capturas.
        </p>
      )}
      {result.note && <p className="break-words text-sm text-admin-text">{result.note}</p>}
      {result.reason && <p className="break-words text-[13px] text-admin-danger">Motivo del rechazo: {result.reason}</p>}
      <ResultShots images={result.images} />
    </li>
  )
}

function TournamentResultsPage() {
  const { id = "" } = useParams()
  const { data: results = NO_RESULTS, isLoading, isError, refetch } = useTournamentResults(id)
  const { data: battles = NO_BATTLES } = useBattles(id)
  const { mutate: review, mutateAsync: reviewAsync, isPending } = useReviewResult()
  const [filter, setFilter] = useState<Filter>("pending")
  const [approving, setApproving] = useState<TournamentResult | null>(null)
  const [rejecting, setRejecting] = useState<TournamentResult | null>(null)
  const [registering, setRegistering] = useState<TBattle | null>(null)
  const [open, setOpen] = useState<"reject" | "register" | null>(null)

  const pending = results.filter((result) => result.status === "pending")
  const reviewed = results.filter((result) => result.status !== "pending")
  const missing = battles.filter((battle) => battle.teamOne && battle.teamTwo && !battle.winner)
  const visible = filter === "pending" ? pending : reviewed

  const isDisputed = (result: TournamentResult) =>
    pending.some((other) => other.battle?._id === result.battle?._id && other.winner !== result.winner)

  return (
    <div className="pagina-corta space-y-5">
      <PageHeader title="Resultados" description="Revisa lo que envían los equipos. Al confirmar, el ganador avanza en la llave." />

      {isLoading ? (
        <PageLoading />
      ) : (
        <section aria-label="Resultados del torneo" className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
          {isError ? (
            <EmptyState
              icon={TriangleAlert}
              title="No se pudieron cargar los resultados"
              text="Revisa tu conexión y vuelve a intentarlo."
              action={
                <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                  Reintentar
                </Button>
              }
            />
          ) : (
            <>
              <div className="border-b border-admin-border px-4 py-2">
                <FilterTabs<Filter>
                  label="Filtrar resultados"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: "pending", label: "Por revisar", count: pending.length },
                    { value: "missing", label: "Sin ganador", count: missing.length },
                    { value: "reviewed", label: "Revisados", count: reviewed.length },
                  ]}
                />
              </div>
              {filter === "missing" ? (
                missing.length === 0 ? (
                  <EmptyState icon={Swords} title="No falta ningún resultado" text="Aquí aparecen los versus con sus dos equipos y sin ganador." />
                ) : (
                  <ul>
                    {missing.map((battle) => (
                      <li
                        key={battle._id}
                        className="flex flex-col gap-3 border-b border-admin-border px-4 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-2 sm:w-80">
                          <p className="text-[13px] text-admin-muted">
                            Ronda {battle.round}, {formatDate(battle.date)}
                          </p>
                          <MatchTeams teamOne={battle.teamOne} teamTwo={battle.teamTwo} />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setRegistering(battle)
                            setOpen("register")
                          }}
                        >
                          Registrar resultado
                        </Button>
                      </li>
                    ))}
                  </ul>
                )
              ) : visible.length === 0 ? (
                <EmptyState
                  icon={ClipboardCheck}
                  title={filter === "pending" ? "Nada por revisar" : "Todavía no revisaste ninguno"}
                  text={filter === "pending" ? "Cuando un equipo suba su resultado aparecerá aquí." : undefined}
                />
              ) : (
                <ul>
                  {visible.map((result) => (
                    <ResultItem
                      key={result._id}
                      result={result}
                      disputed={isDisputed(result)}
                      onApprove={() => setApproving(result)}
                      onReject={() => {
                        setRejecting(result)
                        setOpen("reject")
                      }}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      )}

      <ModalDelete
        isOpen={approving !== null}
        onClose={() => setApproving(null)}
        pending={isPending}
        destructive={false}
        title="¿Confirmar este resultado?"
        description={approving ? `${winnerName(approving)} queda como ganador y avanza en la llave.` : undefined}
        confirmLabel="Confirmar resultado"
        onSuccess={() =>
          approving &&
          review(
            { id: approving._id, status: "approved" },
            { onSuccess: () => CustomToast.success("Resultado confirmado"), onSettled: () => setApproving(null) }
          )
        }
      />

      <FormPanel
        kind="dialog"
        open={open === "reject"}
        onOpenChange={(next) => !next && setOpen(null)}
        title="Rechazar resultado"
        description="El equipo verá el motivo y podrá enviarlo de nuevo."
      >
        <Formik
          key={rejecting?._id}
          initialValues={{ reason: "" }}
          validationSchema={rejectSchema}
          onSubmit={async ({ reason }) => {
            if (!rejecting) return
            try {
              await reviewAsync({ id: rejecting._id, status: "rejected", reason: reason.trim() })
              CustomToast.success("Resultado rechazado")
              setOpen(null)
            } catch {
              // El aviso ya lo muestra la API.
            }
          }}
        >
          <PanelForm submitLabel="Rechazar resultado">
            <PanelTextArea name="reason" label="Motivo" required rows={3} placeholder="La captura no muestra el marcador" />
          </PanelForm>
        </Formik>
      </FormPanel>

      <ResultDialog confirm match={registering} open={open === "register"} onClose={() => setOpen(null)} />
    </div>
  )
}

export default TournamentResultsPage
