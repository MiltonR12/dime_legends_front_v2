import { useEffect, useRef, useState } from "react"
import { ArrowLeft, Loader2, Palette, Pencil } from "lucide-react"
import { baseLook, sameLook } from "@/broadcast/looks"
import type { Look } from "@/broadcast/types"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useDesignActions } from "@/hooks/broadcast"
import { cn } from "@/lib/utils"
import { BASE_CHOICES, type Choice } from "./DesignGallery"
import DesignSlides from "./DesignSlides"
import LookEditor from "./LookEditor"

/** Lo que se abre: un diseño para verlo, el mismo para editarlo, o uno en blanco. */
export type DesignView = { choice: Choice | null; edit?: boolean }

export const NEW_DESIGN: DesignView = { choice: null, edit: true }

type Props = {
  view: DesignView | null
  onClose: () => void
  /** Puede guardar diseños en su cuenta. Quien solo maneja la transmisión, no. */
  canSave: boolean
  /** Lo pone en las nueve pantallas del torneo. Sin esto, solo se ve y se guarda. */
  onUse?: (look: Look, designId?: string) => Promise<boolean>
  /** Ya es el del torneo. */
  used?: boolean
  /** Hay una pantalla al aire. */
  live?: boolean
}

/** Un diseño completo: se recorre como presentación, se elige y se personaliza en el mismo sitio. */
function DesignDialog({ view, onClose, ...props }: Props) {
  // Mientras se cierra conserva lo que mostraba.
  const last = useRef(view)
  const count = useRef(0)
  if (view && view !== last.current) {
    last.current = view
    count.current += 1
  }
  const shown = view ?? last.current
  const guard = useRef<() => boolean>(() => true)
  const close = () => guard.current() && onClose()
  return (
    <Dialog open={view !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-w-6xl">
        {shown && <DesignPanel key={count.current} view={shown} guard={guard} onClose={onClose} {...props} />}
      </DialogContent>
    </Dialog>
  )
}

type PanelProps = Omit<Props, "view"> & {
  view: DesignView
  /** Decide si se puede cerrar ya, o antes hay que preguntar. */
  guard: React.MutableRefObject<() => boolean>
}

function DesignPanel({ view, guard, onClose, canSave, onUse, used, live }: PanelProps) {
  const { choice } = view
  const own = choice?.design?.mine ? choice.design : undefined
  const [start] = useState(() => ({ look: choice?.look ?? baseLook("altiplano"), name: own?.name ?? (choice ? `${choice.name} propio`.slice(0, 40) : "") }))
  const [editing, setEditing] = useState(Boolean(view.edit))
  const [look, setLook] = useState<Look>(start.look)
  const [name, setName] = useState(start.name)
  const [asking, setAsking] = useState<"close" | "back" | null>(null)
  const [busy, setBusy] = useState(false)
  const created = useRef<string | null>(null)
  const { save } = useDesignActions()

  const dirty = editing && (!sameLook(look, start.look) || name !== start.name)
  const incomplete = look.backdrop === "custom" && !look.backgroundUrl
  const named = name.trim().length >= 3

  useEffect(() => {
    guard.current = () => {
      if (busy) return false
      if (dirty) setAsking("close")
      return !dirty
    }
    return () => {
      guard.current = () => true
    }
  }, [busy, dirty, guard])

  const run = async (task: () => Promise<boolean>) => {
    setBusy(true)
    const done = await task().catch(() => false)
    setBusy(false)
    if (done) onClose()
  }

  /** Guarda y, dentro de un torneo, lo pone. Si poner falla, al repetir no se crea otro. */
  const store = (asNew: boolean) =>
    run(async () => {
      const id = asNew ? (created.current ?? undefined) : own?._id
      const design = await save.mutateAsync({ id, name: name.trim(), look })
      if (asNew) created.current = design._id
      return onUse ? onUse(look, design._id) : true
    })

  const back = () => {
    setLook(start.look)
    setName(start.name)
    setEditing(false)
  }

  const title = !choice ? "Nuevo diseño" : editing && !own ? `Personalizar ${choice.name}` : choice.name
  const note = editing
    ? own && (own.status === "approved" || own.status === "pending")
      ? "Al guardar los cambios vuelve a revisión. Los torneos que ya lo usan no cambian."
      : canSave
        ? "Se guarda en Mis diseños. Solo tú lo ves hasta que lo envíes a la galería."
        : "Cambia solo este torneo."
    : choice?.note
  const verb = onUse ? "Guardar y usar" : "Guardar diseño"

  return (
    <>
      <DialogHeader>
        <DialogTitle className="truncate">{title}</DialogTitle>
        <DialogDescription>{note}</DialogDescription>
      </DialogHeader>
      <DialogBody>
        <div className={cn(editing && "max-lg:space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6")}>
          <div className={cn("min-w-0", editing && "self-start max-lg:contents lg:sticky lg:top-0")}>
            <DesignSlides look={look} compact={editing} />
          </div>
          {editing && (
            <div className="space-y-6">
              {canSave && (
                <div className="space-y-1.5">
                  <Label htmlFor="diseno-nombre">Nombre</Label>
                  <Input id="diseno-nombre" value={name} maxLength={40} autoComplete="off" onChange={(event) => setName(event.target.value)} />
                </div>
              )}
              <fieldset>
                <legend className="text-sm font-medium text-admin-text">Estilo</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {BASE_CHOICES.map((item) => {
                    const chosen = item.look.base === look.base
                    return (
                      <button
                        key={item.key}
                        type="button"
                        aria-pressed={chosen}
                        onClick={() => {
                          if (chosen) return
                          // Los colores cambiados a mano se conservan; los del estilo anterior, no.
                          const untouched = sameLook({ ...look, backdrop: "base", backgroundUrl: "" }, baseLook(look.base))
                          setLook({ ...look, base: item.look.base, colors: untouched ? item.look.colors : look.colors })
                        }}
                        className={cn(
                          "flex min-h-11 items-center gap-2 rounded-md border px-3 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent",
                          chosen ? "border-admin-accent bg-admin-accent/10 text-admin-text" : "border-admin-border text-admin-muted hover:bg-admin-row",
                        )}
                      >
                        <span aria-hidden className="flex h-4 w-8 shrink-0 overflow-hidden rounded-sm">
                          {[item.look.colors.surface, item.look.colors.blue, item.look.colors.accent, item.look.colors.red].map((color, at) => (
                            <span key={at} className="flex-1" style={{ background: color }} />
                          ))}
                        </span>
                        <span className="truncate">{item.name}</span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <LookEditor look={look} onChange={setLook} />
            </div>
          )}
        </div>
      </DialogBody>
      <DialogFooter className="sm:items-center">
        {live && onUse && <p className="text-[13px] leading-5 text-admin-warning sm:mr-auto">Estás al aire: el cambio se ve al momento.</p>}
        {editing ? (
          <>
            {choice && (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => (dirty ? setAsking("back") : back())}>
                <ArrowLeft /> Volver
              </Button>
            )}
            {onUse && (
              <Button type="button" variant={canSave ? "outline" : "default"} disabled={incomplete || busy} onClick={() => run(() => onUse(look))}>
                Usar sin guardar
              </Button>
            )}
            {canSave && own && (
              <Button type="button" variant="outline" disabled={!named || incomplete || busy} onClick={() => store(true)}>Guardar como nuevo</Button>
            )}
            {canSave && (
              <Button type="button" disabled={!named || incomplete || busy} onClick={() => store(!own)}>
                {busy && <Loader2 className="animate-spin" />}
                {own ? (onUse ? "Guardar cambios y usar" : "Guardar cambios") : verb}
              </Button>
            )}
          </>
        ) : (
          choice && (
            <>
              {(canSave || onUse) && (
                <Button type="button" variant="outline" disabled={busy} onClick={() => setEditing(true)}>
                  {own ? <Pencil /> : <Palette />}
                  {own ? "Editar" : "Personalizar"}
                </Button>
              )}
              {onUse && (
                <Button type="button" disabled={used || busy} onClick={() => run(() => onUse(choice.look, choice.design?._id))}>
                  {busy && <Loader2 className="animate-spin" />}
                  {used ? "Es el que usas" : "Usar este diseño"}
                </Button>
              )}
            </>
          )
        )}
      </DialogFooter>
      <ModalDelete
        isOpen={asking !== null}
        title="¿Salir sin guardar?"
        description="Se pierden los cambios de este diseño."
        confirmLabel="Salir sin guardar"
        cancelLabel="Seguir editando"
        onClose={() => setAsking(null)}
        onSuccess={() => {
          const to = asking
          setAsking(null)
          if (to === "back") back()
          else onClose()
        }}
      />
    </>
  )
}

export default DesignDialog
