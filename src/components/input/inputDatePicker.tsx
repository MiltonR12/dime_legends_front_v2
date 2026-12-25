import { useField } from "formik"
import { es } from "date-fns/locale"
import { DateTimePicker } from "../ui/DateTimePicker"
import FieldShell from "./FieldShell"

type Props = {
  label: string
  name: string
  required?: boolean
  className?: string
}

function InputDatePicker({ label, name, required, className }: Props) {
  const [{ value }, , { setValue }] = useField<Date | undefined>(name)

  return (
    <FieldShell name={name} label={label} required={required}>
      <DateTimePicker
        locale={es}
        hourCycle={24}
        granularity="minute"
        displayFormat={{ hour24: "PP, HH:mm" }}
        placeholder="Elige fecha y hora"
        value={value}
        onChange={setValue}
        className={className}
      />
    </FieldShell>
  )
}

export default InputDatePicker
