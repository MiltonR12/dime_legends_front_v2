import { useRef, type ReactNode } from "react"
import { Loader2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

type Props = {
  title?: string
  description?: ReactNode
  /** Verbo de la acción: "Eliminar equipo", no "Aceptar". */
  confirmLabel?: string
  cancelLabel?: string
  pending?: boolean
  /** Falso cuando la acción pide confirmar pero no quita nada. */
  destructive?: boolean
  onSuccess: () => void
  isOpen: boolean
  onClose: () => void
}

/** Confirmación de algo que no se puede deshacer. El foco empieza en Cancelar y Escape también cancela. */
function ModalDelete({
  onSuccess,
  isOpen,
  onClose,
  title = "¿Eliminar este equipo?",
  description = "Esta acción no se puede deshacer.",
  confirmLabel = "Eliminar",
  cancelLabel = "Cancelar",
  pending = false,
  destructive = true,
}: Props) {
  // Mientras se cierra conserva el texto con el que se abrió: quien lo usa ya olvidó de qué elemento era.
  const shown = useRef({ title, description, confirmLabel, cancelLabel })
  if (isOpen) shown.current = { title, description, confirmLabel, cancelLabel }

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && !pending && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">{shown.current.title}</AlertDialogTitle>
          <AlertDialogDescription>{shown.current.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{shown.current.cancelLabel}</AlertDialogCancel>
          <Button type="button" variant={destructive ? "destructive" : "default"} disabled={pending} onClick={onSuccess}>
            {pending && <Loader2 className="animate-spin" />}
            {shown.current.confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default ModalDelete
