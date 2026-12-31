import type { ReactNode } from "react"
import { getIn, useFormikContext } from "formik"

/** Error visible de un campo: solo después de tocarlo o de intentar guardar. */
// eslint-disable-next-line react-refresh/only-export-components
export function useFieldError(name: string) {
  const { errors, touched } = useFormikContext()
  const error = getIn(errors, name)
  return getIn(touched, name) && typeof error === "string" ? error : undefined
}

type Props = {
  name: string
  label: string
  required?: boolean
  hint?: ReactNode
  children: ReactNode
}

/** Etiqueta, campo, ayuda y error con la misma separación en todos los formularios del panel. */
function FieldShell({ name, label, required, hint, children }: Props) {
  const error = useFieldError(name)

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label id={`${name}-label`} htmlFor={name} className="text-sm font-medium leading-5 text-admin-text">
        {label}
        {required && <span className="text-admin-muted" aria-hidden> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} role="alert" className="text-[13px] leading-5 text-admin-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-[13px] leading-5 text-admin-muted">{hint}</p>
      )}
    </div>
  )
}

export default FieldShell
