import { useState } from "react"
import { Formik } from "formik"
import { Plus } from "lucide-react"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import TeamFields from "@/components/form/TeamFields"
import { Button } from "@/components/ui/button"
import { useCreateTeam } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"
import { newTeamSchema } from "@/lib/validateTeam"

type Props = {
  id: string
  disabled?: boolean
  withIds?: boolean
}

type Values = {
  name: string
  captain: string
  phone: string
  image: File | null
  players: string[]
}

const EMPTY: Values = { name: "", captain: "", phone: "", image: null, players: [""] }

function ModalCreateTeam({ id, disabled, withIds }: Props) {
  const { mutateAsync: createTeam } = useCreateTeam()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button type="button" disabled={disabled} onClick={() => setIsOpen(true)}>
        <Plus /> Crear equipo
      </Button>
      <FormPanel
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Crear equipo"
        description="Queda inscrito en este torneo sin pasar por el formulario público."
      >
        <Formik<Values>
          initialValues={EMPTY}
          validationSchema={newTeamSchema(withIds)}
          onSubmit={(values, { setSubmitting }) => {
            createTeam({ id, ...values })
              .then(() => {
                CustomToast.success(`${values.name.trim()} ya está en el torneo`)
                setIsOpen(false)
              })
              .catch(() => undefined)
              .finally(() => setSubmitting(false))
          }}
        >
          <PanelForm submitLabel="Crear equipo">
            <TeamFields withCaptain withPhone withIds={withIds} />
          </PanelForm>
        </Formik>
      </FormPanel>
    </>
  )
}

export default ModalCreateTeam
