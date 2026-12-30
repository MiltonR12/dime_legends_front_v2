import { useCallback, useEffect, useState } from "react"
import { Check, Loader2, RefreshCw } from "lucide-react"
import { defaultBoxes, isMeasured, shapeOf } from "@/broadcast/boxes"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { captureSource, connectObs, listGameSources, OBS_URL, obsConnected } from "@/ia/obs"
import { loadImage } from "@/ia/reader"
import { cn } from "@/lib/utils"
import BoxesEditor from "./BoxesEditor"
import { DeskSelect } from "./DeskSelect"
import type { DraftMemory } from "./useDraftMemory"
import type { LiveDraft } from "./useLiveDraft"

const STEPS = ["Conectar OBS", "Elegir el juego", "Revisar los cuadros"]
const NONE = "__none__"

type Props = { open: boolean; onClose: () => void; live: LiveDraft; memory: DraftMemory }

/** Paso a paso para que la mesa lea el draft desde OBS. */
function LiveDraftSetup({ open, onClose, live, memory }: Props) {
  const [step, setStep] = useState(0)
  const [url, setUrl] = useState(OBS_URL)
  const [password, setPassword] = useState("")
  const [sources, setSources] = useState<string[]>([])
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const { source, setSource } = live

  const look = useCallback(async (name: string) => {
    setBusy(true)
    setError("")
    setImage(null)
    try {
      const next = await loadImage(await captureSource(name))
      if (!next) throw new Error("vacía")
      setImage(next)
    } catch {
      setError("OBS no da la imagen de esa fuente. Revisa que esté en una escena y que se vea el juego.")
    } finally {
      setBusy(false)
    }
  }, [])

  const findSources = useCallback(async () => {
    const names = await listGameSources()
    setSources(names)
    setStep(1)
    const name = names.includes(source) ? source : names.length === 1 ? names[0] : ""
    if (name !== source) setSource(name)
    if (name) await look(name)
  }, [look, setSource, source])

  useEffect(() => {
    if (!open) return
    setStep(0)
    setImage(null)
    setError("")
    if (obsConnected()) findSources().catch(() => setStep(0))
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  async function connect() {
    setBusy(true)
    setError("")
    try {
      await connectObs(url.trim(), password)
      await findSources()
    } catch {
      setError("No se pudo conectar. Revisa que OBS esté abierto, que el servidor esté activado y que la contraseña sea la misma.")
    } finally {
      setBusy(false)
    }
  }

  const shape = image ? shapeOf(image.naturalWidth, image.naturalHeight) : ""
  const boxes = memory.placed[shape] ?? defaultBoxes(shape)

  function goBoxes() {
    setEditing(!memory.placed[shape] && !isMeasured(shape))
    setStep(2)
  }

  function finish() {
    onClose()
    live.start()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className={step === 2 ? "max-w-4xl" : "max-w-xl"}>
        <DialogHeader>
          <DialogTitle>Configurar la detección automática</DialogTitle>
          <DialogDescription>Son tres pasos, en la misma computadora donde está OBS.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-5">
          <ol className="flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
            {STEPS.map((label, at) => (
              <li key={label} aria-current={at === step ? "step" : undefined} className={cn("flex items-center gap-2", at === step ? "text-admin-text" : "text-admin-muted")}>
                <span className={cn("grid h-6 w-6 place-items-center rounded-full border text-[12px]", at === step ? "border-admin-accent" : "border-admin-border-strong")}>
                  {at < step ? <Check className="h-3.5 w-3.5" aria-label="Listo" /> : at + 1}
                </span>
                {label}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                void connect()
              }}
            >
              <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-6 text-admin-muted">
                <li>Abre OBS y entra a <strong className="font-medium text-admin-text">Herramientas → Ajustes del servidor WebSocket</strong>.</li>
                <li>Marca <strong className="font-medium text-admin-text">Habilitar servidor WebSocket</strong> y presiona Aplicar.</li>
                <li>Presiona <strong className="font-medium text-admin-text">Mostrar información de conexión</strong>, copia la contraseña y pégala aquí.</li>
                <li>Si el navegador pide permiso para conectarse a tu equipo o a la red local, acéptalo.</li>
              </ol>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-[13px] leading-5 text-admin-muted">
                  Contraseña de OBS
                  <Input type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5" />
                </label>
                <label className="text-[13px] leading-5 text-admin-muted">
                  Dirección (casi nunca cambia)
                  <Input value={url} onChange={(event) => setUrl(event.target.value)} className="mt-1.5" />
                </label>
              </div>
              <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Conectar</Button>
            </form>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm leading-6 text-admin-muted">Elige la fuente de OBS donde se ve el juego: la captura del celular, del emulador o de la ventana.</p>
              {sources.length ? (
                <div className="flex flex-wrap items-end gap-3">
                  <DeskSelect
                    label="Fuente del juego"
                    className="min-w-56 flex-1"
                    value={source || NONE}
                    onChange={(name) => {
                      if (name === NONE) return
                      setSource(name)
                      void look(name)
                    }}
                    options={[...(source ? [] : [{ value: NONE, label: "Elegir fuente" }]), ...sources.map((name) => ({ value: name, label: name }))]}
                  />
                  <Button type="button" variant="outline" disabled={!source || busy} onClick={() => look(source)}><RefreshCw className={cn(busy && "animate-spin")} /> Actualizar</Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p role="alert" className="text-sm text-admin-warning">OBS no tiene ninguna fuente con el juego. Agrega una captura de ventana, de juego o de tu capturadora, y vuelve a buscar.</p>
                  <Button type="button" variant="outline" onClick={() => findSources().catch(() => setStep(0))}><RefreshCw /> Buscar otra vez</Button>
                </div>
              )}
              {image && <img src={image.src} alt="Lo que se ve en esa fuente" className="max-h-64 w-full rounded-md bg-admin-input object-contain" />}
            </div>
          )}

          {step === 2 && image && (
            <div className="space-y-4">
              <p className="text-sm leading-6 text-admin-muted">
                Con la selección de personajes abierta en el juego, los cuadros deben caer sobre los bans y los personajes. Si ahora se ve otra cosa, abre un draft y presiona Actualizar.
              </p>
              <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => look(source)}><RefreshCw className={cn(busy && "animate-spin")} /> Actualizar</Button>
              <BoxesEditor
                src={image.src}
                width={image.naturalWidth}
                height={image.naturalHeight}
                boxes={boxes}
                editing={editing}
                onEdit={setEditing}
                onPlace={(next) => memory.place(shape, next)}
              />
              <p className="text-sm leading-6 text-admin-muted">El equipo de la izquierda en el juego se escribe en Azul, y el de la derecha en Rojo.</p>
            </div>
          )}
          {step === 2 && !image && busy && <p className="flex items-center gap-2 text-sm text-admin-muted"><Loader2 className="h-4 w-4 animate-spin" /> Pidiendo la imagen a OBS…</p>}
          {step === 2 && !image && !busy && <Button type="button" variant="outline" onClick={() => look(source)}><RefreshCw /> Actualizar</Button>}
          {error && <p role="alert" className="text-sm text-admin-danger">{error}</p>}
        </DialogBody>
        {step > 0 && (
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>Atrás</Button>
            {step === 1 ? <Button type="button" disabled={!image || busy} onClick={goBoxes}>Siguiente</Button> : <Button type="button" disabled={!image} onClick={finish}>Activar detección</Button>}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default LiveDraftSetup
