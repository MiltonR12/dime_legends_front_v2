import { useEffect, useRef } from "react"
import { useFormikContext } from "formik"

/** Al intentar guardar con errores, lleva el foco al primer campo que falta corregir. */
export function useFocusInvalid() {
  const form = useRef<HTMLFormElement>(null)
  const { submitCount, isSubmitting, isValid } = useFormikContext()
  const handled = useRef(0)

  useEffect(() => {
    if (isSubmitting || submitCount === handled.current) return
    handled.current = submitCount
    if (!isValid) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [submitCount, isSubmitting, isValid])

  return form
}
