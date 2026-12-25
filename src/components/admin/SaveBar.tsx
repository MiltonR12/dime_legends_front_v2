import { useFormikContext } from "formik"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

/** Aparece abajo solo cuando hay cambios sin guardar. Va dentro de Formik. */
function SaveBar({ submitLabel = "Guardar cambios" }: { submitLabel?: string }) {
  const { dirty, isSubmitting, isValid, submitCount, resetForm } = useFormikContext()

  if (!dirty) return null

  const failed = submitCount > 0 && !isValid && !isSubmitting

  return (
    <div className="sticky -bottom-4 z-20 md:bottom-0 -mx-4 flex flex-col gap-3 border-t border-admin-border bg-admin-raised px-4 py-3 duration-150 animate-in fade-in-0 slide-in-from-bottom-2 sm:flex-row sm:items-center sm:justify-between md:mx-0 md:rounded-lg md:border md:shadow-lg md:shadow-black/30">
      <p role="status" className={failed ? "text-sm text-admin-danger" : "text-sm text-admin-muted"}>
        {failed ? "Revisa los campos marcados." : "Tienes cambios sin guardar."}
      </p>
      <div className="flex gap-2 max-sm:[&>button]:flex-1">
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => resetForm()}>
          Descartar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Guardando" : submitLabel}
        </Button>
      </div>
    </div>
  )
}

export default SaveBar
