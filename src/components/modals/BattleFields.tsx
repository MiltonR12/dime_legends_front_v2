import { useMemo } from "react"
import { useFormikContext } from "formik"
import type { Team } from "@/app/api/team/team.types"
import InputDatePicker from "../input/inputDatePicker"
import InputGroupRadioButton from "../input/InputGroupRadioButton"
import InputNumber from "../input/InputNumber"
import InputSelect from "../input/InputSelect"

type Props = {
  teams: Team[]
  /** Oculta ronda y grupo (en el lienzo libre no hacen falta). */
  compact?: boolean
}

function BattleFields({ teams, compact = false }: Props) {
  const { isSubmitting } = useFormikContext()
  const options = useMemo(
    () =>
      teams
        .filter((team) => team.status !== "inactive")
        .map((team) => ({ value: team._id, label: team.name, image: team.image })),
    [teams]
  )

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <InputSelect label="Equipo 1" name="teamOne" list={options} placeholder="Por definir" disabled={isSubmitting} />
        <InputSelect label="Equipo 2" name="teamTwo" list={options} placeholder="Por definir" disabled={isSubmitting} />
      </div>
      <InputDatePicker name="date" label="Fecha y hora" />
      {!compact && (
        <div className="grid gap-5 sm:grid-cols-2">
          <InputNumber label="Ronda" name="round" min={0} max={10} disabled={isSubmitting} />
          <InputGroupRadioButton
            label="Llave"
            name="group"
            options={[
              { value: "A", label: "Ganadores" },
              { value: "B", label: "Perdedores" },
            ]}
            disabled={isSubmitting}
          />
        </div>
      )}
    </>
  )
}

export default BattleFields
