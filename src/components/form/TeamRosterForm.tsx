import { Formik } from "formik"
import type { OwnedTeam } from "@/app/api/team/team.types"
import { PanelForm } from "@/components/admin/FormPanel"
import { useCreateOwnedTeam, useUpdateTeam } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"
import { ownedTeamSchema } from "@/lib/validateTeam"
import TeamFields from "./TeamFields"

type Props = {
  team?: OwnedTeam | null
  onDone?: () => void
}

/** Va dentro de FormPanel, que pone el título y las acciones. */
function TeamRosterForm({ team, onDone }: Props) {
  const { mutateAsync: createTeam } = useCreateOwnedTeam()
  const { mutateAsync: updateTeam } = useUpdateTeam()

  return (
    <Formik<{
      name: string
      phone: string
      image: File | string | null
      players: string[]
    }>
      enableReinitialize
      initialValues={{
        name: team?.name ?? "",
        phone: team?.phone ?? "",
        image: team?.image ?? null,
        players: team?.players?.length ? team.players : [""],
      }}
      validationSchema={ownedTeamSchema}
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
      <PanelForm submitLabel={team ? "Guardar cambios" : "Crear equipo"}>
        <TeamFields withPhone />
      </PanelForm>
    </Formik>
  )
}

export default TeamRosterForm
