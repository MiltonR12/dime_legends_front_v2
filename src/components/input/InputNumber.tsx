import { useEffect, useState } from "react"
import { useField } from "formik"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import FieldShell, { useFieldError } from "./FieldShell"

type Props = {
  label: string
  name: string
  required?: boolean
  disabled?: boolean
  min?: number
  max?: number
}

function InputNumber({ label, name, required, disabled, min = 1, max = 50 }: Props) {
  const [{ value }, , { setValue }] = useField<number>(name)
  const error = useFieldError(name)
  // Mientras se escribe se permite borrar o pasar por un número intermedio; al salir se ajusta al rango.
  const [text, setText] = useState(String(value ?? ""))

  useEffect(() => {
    setText(String(value ?? ""))
  }, [value])

  const commit = (next: number) => {
    const valid = Number.isFinite(next) ? Math.min(max, Math.max(min, Math.trunc(next))) : value
    setValue(valid)
    setText(String(valid))
  }

  return (
    <FieldShell name={name} label={label} required={required}>
      <div className="flex">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Restar uno a ${label.toLowerCase()}`}
          disabled={disabled || Number(value) <= min}
          onClick={() => commit(Number(value) - 1)}
          className="rounded-r-none border-r-0"
        >
          <Minus />
        </Button>
        <Input
          id={name}
          name={name}
          inputMode="numeric"
          autoComplete="off"
          value={text}
          disabled={disabled}
          aria-invalid={!!error}
          onChange={(event) => {
            const typed = event.target.value.replace(/\D/g, "")
            setText(typed)
            const next = Number(typed)
            if (typed && next >= min && next <= max) setValue(next)
          }}
          onBlur={() => commit(text ? Number(text) : NaN)}
          className="w-20 min-w-0 flex-1 rounded-none text-center tabular-nums focus-visible:z-10 sm:flex-none"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Sumar uno a ${label.toLowerCase()}`}
          disabled={disabled || Number(value) >= max}
          onClick={() => commit(Number(value) + 1)}
          className="rounded-l-none border-l-0"
        >
          <Plus />
        </Button>
      </div>
    </FieldShell>
  )
}

export default InputNumber
