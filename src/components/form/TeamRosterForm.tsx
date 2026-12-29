import { useMemo, useState } from "react"
import { Formik } from "formik"
import type { OwnedTeam } from "@/app/api/team/team.types"
import { PanelForm } from "@/components/admin/FormPanel"
import { cn } from "@/lib/utils"
import { useCreateOwnedTeam, useUpdateTeam } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"
import { isPlayerId, playerIdRows } from "@/lib/mlbbId"
import { ownedTeamSchema } from "@/lib/validateTeam"
import TeamFields from "./TeamFields"

type Props = {
  team?: OwnedTeam | null
  /** Viene de un torneo: con ID si es de Mobile Legends, con nombre si no. Sin él, se elige aquí. */
  withIds?: boolean
  minPlayers?: number
  onDone?: () => void
}

const KINDS = [
  { ids: true, label: "Mobile Legends", hint: "Cada jugador va con su ID." },
  { ids: false, label: "Otro juego", hint: "Cada jugador va con su nombre." },
]

/** Va dentro de FormPanel, que pone el título y las acciones. */
function TeamRosterForm({ team, withIds, minPlayers = 1, onDone }: Props) {
  const saved = team?.players ?? []
  const [ids, setIds] = useState(withIds ?? (team ? saved.some(isPlayerId) : true))
  const { mutateAsync: createTeam } = useCreateOwnedTeam()
  const { mutateAsync: updateTeam } = useUpdateTeam()

  const schema = useMemo(() => ownedTeamSchema(ids), [ids])
  const rowsFor = (byId: boolean) => {
    if (byId) return playerIdRows(saved, team ? 1 : minPlayers)
    const names = saved.filter((player) => !isPlayerId(player))
    return names.length ? names : [""]
  }

  return (
    <Formik<{
      name: string
      phone: string
      image: File | string | null
      players: string[]
    }>
      initialValues={{
        name: team?.name ?? "",
        phone: team?.phone ?? "",
        image: team?.image ?? null,
        players: rowsFor(ids),
      }}
      validationSchema={schema}
      onSubmit={(values, { setSubmitting }) => {
        const request = team
          ? updateTeam({ ...values, id: team._id })
          : createTeam({
              name: values.name,
              phone: values.phone,
              players: values.players,
              image: values.image instanceof File ? values.image : null,
            })

        request
          .then(() => {
            CustomToast.success(team ? "Equipo actualizado" : "Equipo creado")
            onDone?.()
          })
          .catch(() => undefined)
          .finally(() => setSubmitting(false))
      }}
    >
      {({ setFieldValue }) => (
        <PanelForm submitLabel={team ? "Guardar cambios" : "Crear equipo"}>
          {withIds === undefined && (
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium leading-5 text-admin-text">¿Para qué juego es el equipo?</legend>
              <div className="grid grid-cols-2 gap-2">
                {KINDS.map((kind) => (
                  <button
                    key={kind.label}
                    type="button"
                    aria-pressed={ids === kind.ids}
                    onClick={() => {
                      if (ids === kind.ids) return
                      setIds(kind.ids)
                      setFieldValue("players", rowsFor(kind.ids), false)
                    }}
                    className={cn(
                      "rounded-md border border-admin-border-strong bg-admin-input px-3 py-2.5 text-left text-sm text-admin-text transition-colors duration-150 hover:border-admin-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent",
                      ids === kind.ids && "border-admin-accent bg-admin-accent/10"
                    )}
                  >
                    <span className="block font-medium">{kind.label}</span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-admin-muted">{kind.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <TeamFields withPhone withIds={ids} />
        </PanelForm>
      )}
    </Formik>
  )
}

export default TeamRosterForm
