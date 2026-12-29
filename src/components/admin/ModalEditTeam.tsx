import { Formik } from "formik"
import type { Team } from "@/app/api/team/team.types"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import TeamFields from "@/components/form/TeamFields"
import { useUpdateTeam } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"
import { isPlayerId } from "@/lib/mlbbId"
import { editTeamSchema } from "@/lib/validateTeam"

type Props = {
  data: Team
  isOpen: boolean
  setIsOpen: (value: boolean) => void
}

function ModalEditTeam({ data, isOpen, setIsOpen }: Props) {
  const { mutateAsync: updateTeam } = useUpdateTeam()

  const withIds = !!data.players?.some(isPlayerId)

  return (
    <FormPanel open={isOpen} onOpenChange={setIsOpen} title={`Editar ${data.name}`}>
      <Formik
        initialValues={{
          name: data.name,
          captain: data.captain,
          image: data.image,
          players: data.players?.length ? data.players : [""],
        }}
        validationSchema={editTeamSchema(withIds)}
        onSubmit={({ image, ...rest }, { setSubmitting }) => {
          updateTeam({ ...rest, image, id: data._id })
            .then(() => {
              CustomToast.success("Equipo actualizado")
              setIsOpen(false)
            })
            .catch(() => undefined)
            .finally(() => setSubmitting(false))
        }}
      >
        <PanelForm submitLabel="Guardar cambios">
          <TeamFields withCaptain withIds={withIds} />
        </PanelForm>
      </Formik>
    </FormPanel>
  )
}

export default ModalEditTeam
