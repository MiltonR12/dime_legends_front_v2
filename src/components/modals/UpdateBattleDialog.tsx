import { useMemo } from "react"
import { Formik } from "formik"
import { useParams } from "react-router-dom"
import type { TBattle } from "@/app/api/battle/battle.types"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import { useUpdateBattle } from "@/hooks/battle"
import { useTeamsByTournament } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"
import { validatCreateeBattle } from "@/lib/validateBattle"
import BattleFields from "./BattleFields"

type Props = {
  battle: TBattle
  isOpen: boolean
  onClose: () => void
}

function UpdateBattleDialog({ battle, isOpen, onClose }: Props) {
  const { id } = useParams()
  const { mutateAsync: updateBattle } = useUpdateBattle()
  const { data: teams = [] } = useTeamsByTournament(id)
  const initialValues = useMemo(
    () => ({
      date: new Date(battle.date),
      teamOne: battle.teamOne?._id || "",
      teamTwo: battle.teamTwo?._id || "",
      round: battle.round,
      group: battle.group ? battle.group : "A",
    }),
    [battle]
  )

  return (
    <FormPanel
      kind="dialog"
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title="Editar versus"
      description={`${battle.teamOne?.name ?? "Por definir"} contra ${battle.teamTwo?.name ?? "por definir"}`}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={validatCreateeBattle}
        onSubmit={(values, { setSubmitting }) => {
          updateBattle({ id: battle._id, ...values })
            .then(() => {
              CustomToast.success("Versus actualizado")
              onClose()
            })
            .catch(() => undefined)
            .finally(() => setSubmitting(false))
        }}
      >
        <PanelForm submitLabel="Guardar cambios">
          <BattleFields teams={teams} />
        </PanelForm>
      </Formik>
    </FormPanel>
  )
}

export default UpdateBattleDialog
