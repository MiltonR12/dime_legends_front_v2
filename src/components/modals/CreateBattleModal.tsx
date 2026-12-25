import { useState } from "react"
import { Formik } from "formik"
import { Plus } from "lucide-react"
import { useParams } from "react-router-dom"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import { Button } from "@/components/ui/button"
import { useCreateBattle } from "@/hooks/battle"
import { useTeamsByTournament } from "@/hooks/team"
import { validatCreateeBattle } from "@/lib/validateBattle"
import BattleFields from "./BattleFields"

type Props = {
  round?: number
  group?: string
  /** Oculta ronda y grupo (en el lienzo libre no hacen falta). */
  compact?: boolean
  /** Posición del nuevo versus en el lienzo. */
  getPosition?: () => { x: number; y: number }
}

function CreateBattleModal({ round = 0, group = "A", compact = false, getPosition }: Props) {
  const { id } = useParams()
  const [isOpen, setIsOpen] = useState(false)
  const { mutateAsync: createBattle } = useCreateBattle()
  const { data: teams = [] } = useTeamsByTournament(id)
  // Se fija al abrir: si cambiara en cada render, el formulario parecería editado.
  const [initialValues, setInitialValues] = useState({ date: new Date(), teamOne: "", teamTwo: "", round, group })

  const open = () => {
    setInitialValues({ date: new Date(), teamOne: "", teamTwo: "", round, group })
    setIsOpen(true)
  }

  return (
    <>
      <Button type="button" onClick={open}>
        <Plus /> Crear versus
      </Button>
      <FormPanel
        kind="dialog"
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Crear versus"
        description="Puedes dejar un equipo por definir y elegirlo después."
      >
        <Formik
          initialValues={initialValues}
          validationSchema={validatCreateeBattle}
          onSubmit={(values, { setSubmitting }) => {
            if (!id) {
              setSubmitting(false)
              return
            }
            const { round: valueRound, group: valueGroup, ...rest } = values
            createBattle({
              tournament: id,
              ...rest,
              ...(compact ? {} : { round: valueRound, group: valueGroup }),
              ...(getPosition ? { position: getPosition() } : {}),
              date: values.date.toISOString(),
            })
              .then(() => setIsOpen(false))
              .catch(() => undefined)
              .finally(() => setSubmitting(false))
          }}
        >
          <PanelForm submitLabel="Crear versus">
            <BattleFields teams={teams} compact={compact} />
          </PanelForm>
        </Formik>
      </FormPanel>
    </>
  )
}

export default CreateBattleModal
