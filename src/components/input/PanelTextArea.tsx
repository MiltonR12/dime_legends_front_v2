import { useField } from "formik"
import { Textarea } from "@/components/ui/textarea"
import FieldShell, { useFieldError } from "./FieldShell"

type Props = {
  label: string
  name: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  rows?: number
}

function PanelTextArea({ label, name, placeholder, required, disabled, rows = 4 }: Props) {
  const [field] = useField<string>(name)
  const error = useFieldError(name)

  return (
    <FieldShell name={name} label={label} required={required}>
      <Textarea id={name} rows={rows} placeholder={placeholder} disabled={disabled} aria-invalid={!!error} {...field} />
    </FieldShell>
  )
}

export default PanelTextArea
