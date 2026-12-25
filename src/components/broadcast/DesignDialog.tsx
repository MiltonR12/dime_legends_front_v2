import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { baseLook, sameLook } from "@/broadcast/looks"
import type { Look, ScreenId } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useDesignActions } from "@/hooks/broadcast"
import { cn } from "@/lib/utils"
import { BASE_CHOICES, SamplePreview, ScreenTabs } from "./DesignGallery"
import LookEditor from "./LookEditor"

export type DesignDraft = { id?: string; name: string; look: Look; /** Ya está en la galería: al guardar vuelve a revisión. */ listed?: boolean }

/** Crear o cambiar un diseño propio, viendo cómo queda. */
function DesignDialog({ draft, onClose }: { draft: DesignDraft | null; onClose: () => void }) {
  const [name, setName] = useState("")
  const [look, setLook] = useState<Look>(baseLook("altiplano"))
  const [screen, setScreen] = useState<ScreenId>("presentacion")
  const [listed, setListed] = useState(false)
  const { save } = useDesignActions()

  useEffect(() => {
    if (!draft) return
    setName(draft.name)
    setLook(draft.look)
    setListed(Boolean(draft.listed))
  }, [draft])

  const incomplete = look.backdrop === "custom" && !look.backgroundUrl
  const ready = name.trim().length >= 3 && !incomplete

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (ready) save.mutate({ id: draft?.id, name: name.trim(), look }, { onSuccess: onClose })
  }

  return (
    <Dialog open={draft !== null} onOpenChange={(open) => !open && !save.isPending && onClose()}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>{draft?.id ? "Editar diseño" : "Nuevo diseño"}</DialogTitle>
          <DialogDescription>
            {listed
              ? "Al guardar vuelve a revisión. Los torneos que ya lo usan no cambian."
              : "Solo tú lo ves hasta que lo envíes a la galería."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form id="diseno" onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="min-w-0 space-y-3 self-start lg:sticky lg:top-0">
              <SamplePreview look={look} screen={screen} className="rounded-md" />
              <ScreenTabs value={screen} onChange={setScreen} />
            </div>
            <div className="space-y-6">
              <div className="space-y-1.5">
                <Label htmlFor="diseno-nombre">Nombre</Label>
                <Input id="diseno-nombre" value={name} maxLength={40} onChange={(event) => setName(event.target.value)} />
              </div>
              <fieldset>
                <legend className="text-sm font-medium text-admin-text">Estilo</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {BASE_CHOICES.map((choice) => {
                    const chosen = choice.look.base === look.base
                    return (
                      <button
                        key={choice.key}
                        type="button"
                        aria-pressed={chosen}
                        onClick={() => {
                          if (chosen) return
                          // Los colores cambiados a mano se conservan; los del estilo anterior, no.
                          const untouched = sameLook({ ...look, backdrop: "base", backgroundUrl: "" }, baseLook(look.base))
                          setLook({ ...look, base: choice.look.base, colors: untouched ? choice.look.colors : look.colors })
                        }}
                        className={cn(
                          "min-h-11 rounded-md border px-3 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent",
                          chosen ? "border-admin-accent bg-admin-accent/10 text-admin-text" : "border-admin-border text-admin-muted hover:bg-admin-row",
                        )}
                      >
                        {choice.name}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <LookEditor look={look} onChange={setLook} />
            </div>
          </form>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={save.isPending} onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="diseno" disabled={!ready || save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />}
            Guardar diseño
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DesignDialog
