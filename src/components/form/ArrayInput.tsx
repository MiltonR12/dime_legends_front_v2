import { Field, FieldArray, getIn, useFormikContext } from "formik"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface ArrayInputProps {
  name: string
  values: string[]
  minPlayers?: number
  maxPlayers?: number
  label: string
  /** Nombre de un elemento: "Jugador", "Regla". */
  itemLabel?: string
  addLabel?: string
  disabled?: boolean
}

/** Lista de textos: Enter en el último campo añade otro. */
function ArrayInput({
  name,
  values,
  minPlayers = 1,
  maxPlayers = 10,
  label,
  itemLabel = "Jugador",
  addLabel = "Añadir jugador",
  disabled = false,
}: ArrayInputProps) {
  const { errors, touched, submitCount } = useFormikContext()
  const canAdd = !disabled && values.length < maxPlayers

  const focusLast = () =>
    requestAnimationFrame(() => {
      const fields = document.querySelectorAll<HTMLInputElement>(`[name^="${name}."]`)
      fields[fields.length - 1]?.focus()
    })

  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="mb-1.5 flex w-full items-baseline justify-between gap-3 text-sm font-medium leading-5 text-admin-text">
        {label}
        <span className="text-xs font-normal tabular-nums text-admin-muted">
          {values.length} de {maxPlayers}
        </span>
      </legend>
      <FieldArray name={name}>
        {({ remove, push }) => (
          <div className="space-y-2">
            {values.map((_, index) => {
              const path = `${name}.${index}`
              const error = getIn(errors, path)
              const shown = typeof error === "string" && (getIn(touched, path) || submitCount > 0)
              return (
                <div key={index}>
                  <div className="flex items-center gap-1.5">
                    <Field
                      as={Input}
                      name={path}
                      aria-label={`${itemLabel} ${index + 1}`}
                      aria-invalid={shown}
                      placeholder={`${itemLabel} ${index + 1}`}
                      onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
                        if (event.key !== "Enter") return
                        event.preventDefault()
                        if (index === values.length - 1 && canAdd && values[index]?.trim()) {
                          push("")
                          focusLast()
                        }
                      }}
                    />
                    {!disabled && values.length > minPlayers && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Quitar ${itemLabel.toLowerCase()} ${index + 1}`}
                        onClick={() => remove(index)}
                        className="hover:text-admin-danger"
                      >
                        <Trash2 />
                      </Button>
                    )}
                  </div>
                  {shown && (
                    <p role="alert" className="mt-1 text-[13px] leading-5 text-admin-danger">
                      {error}
                    </p>
                  )}
                </div>
              )
            })}
            {canAdd && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  push("")
                  focusLast()
                }}
              >
                <Plus /> {addLabel}
              </Button>
            )}
          </div>
        )}
      </FieldArray>
    </fieldset>
  )
}

export default ArrayInput
