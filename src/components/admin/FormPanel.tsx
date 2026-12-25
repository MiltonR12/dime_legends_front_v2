import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Form, useFormikContext } from "formik"
import { Loader2 } from "lucide-react"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useFocusInvalid } from "./useFocusInvalid"

type Kind = "dialog" | "sheet"

type PanelContext = {
  kind: Kind
  setDirty: (dirty: boolean) => void
  requestClose: () => void
}

const FormPanelContext = createContext<PanelContext | null>(null)

type Props = {
  /** sheet para formularios largos, dialog para los cortos. */
  kind?: Kind
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children: ReactNode
}

/** Ventana con formulario. Si hay cambios sin guardar, pregunta antes de cerrarse. */
function FormPanel({ kind = "sheet", open, onOpenChange, title, description, children }: Props) {
  const dirty = useRef(false)
  const [asking, setAsking] = useState(false)

  const change = (next: boolean) => {
    if (!next && dirty.current) {
      setAsking(true)
      return
    }
    onOpenChange(next)
  }
  const latest = useRef(change)
  latest.current = change

  const context = useMemo<PanelContext>(
    () => ({
      kind,
      setDirty: (value) => {
        dirty.current = value
      },
      requestClose: () => latest.current(false),
    }),
    [kind]
  )

  const discard = () => {
    dirty.current = false
    setAsking(false)
    onOpenChange(false)
  }

  // Sin descripción se avisa a Radix para que no la busque.
  const describedBy = description ? {} : { "aria-describedby": undefined }

  return (
    <FormPanelContext.Provider value={context}>
      {kind === "sheet" ? (
        <Sheet open={open} onOpenChange={change}>
          <SheetContent className="sm:max-w-lg" {...describedBy}>
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
              {description && <SheetDescription>{description}</SheetDescription>}
            </SheetHeader>
            {children}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={open} onOpenChange={change}>
          <DialogContent {...describedBy}>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {description && <DialogDescription>{description}</DialogDescription>}
            </DialogHeader>
            {children}
          </DialogContent>
        </Dialog>
      )}
      <ModalDelete
        isOpen={asking}
        onClose={() => setAsking(false)}
        onSuccess={discard}
        title="¿Salir sin guardar?"
        description="Lo que escribiste en este formulario se perderá."
        confirmLabel="Descartar cambios"
        cancelLabel="Seguir editando"
      />
    </FormPanelContext.Provider>
  )
}

type FormProps = {
  children: ReactNode
  submitLabel: string
}

/** Campos y acciones. Va dentro de Formik; las acciones quedan fijas abajo. */
export function PanelForm({ children, submitLabel }: FormProps) {
  const panel = useContext(FormPanelContext)
  const { dirty, isSubmitting } = useFormikContext()
  const setDirty = panel?.setDirty
  const form = useFocusInvalid()

  useEffect(() => {
    setDirty?.(dirty)
    return () => setDirty?.(false)
  }, [dirty, setDirty])

  const Body = panel?.kind === "dialog" ? DialogBody : SheetBody
  const Footer = panel?.kind === "dialog" ? DialogFooter : SheetFooter

  return (
    <Form ref={form} className="flex min-h-0 flex-1 flex-col" noValidate>
      <Body className="space-y-5">{children}</Body>
      <Footer>
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => panel?.requestClose()}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Guardando" : submitLabel}
        </Button>
      </Footer>
    </Form>
  )
}

export default FormPanel
