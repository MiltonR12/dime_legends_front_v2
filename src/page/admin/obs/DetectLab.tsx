import { useEffect, useRef, useState, type DragEvent } from "react"
import { ImagePlus, Loader2, X } from "lucide-react"
import { defaultBoxes, GROUPS, isMeasured, mirrorBox, SLOTS, type Boxes, type GroupKey } from "@/broadcast/boxes"
import type { HeroCard } from "@/broadcast/types"
import FilterTabs from "@/components/admin/FilterTabs"
import ModalDelete from "@/components/modals/ModalDelete"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import DetectBoxes from "./DetectBoxes"
import DetectSlot from "./DetectSlot"
import { tallyOf, useDetectLab, type Shot } from "./useDetectLab"

const GROUP_OPTIONS = GROUPS.map(({ key, label }) => ({ value: key, label }))

/** Con menos lugares reconocidos que esto, lo más probable es que los cuadros no calcen. */
const FEW = 8

const count = (amount: number, one: string, many: string) => `${amount} ${amount === 1 ? one : many}`

/** Probar con capturas guardadas si el draft se reconoce bien. No toca la mesa ni lo que está al aire. */
function DetectLab({ heroes }: { heroes: { list: HeroCard[]; map: Map<string, HeroCard> } }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState("")
  const [editing, setEditing] = useState(false)
  const [group, setGroup] = useState<GroupKey>("blue-ban")
  const [over, setOver] = useState(false)
  const [askForget, setAskForget] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const lab = useDetectLab(heroes.list, open)
  const { shots, samples, shared, placed, readings } = lab
  const lessons = [...new Map([...shared, ...samples].map((sample) => [sample.id, sample])).values()]
  const taught = samples.length > 0 || shared.some(({ mine }) => mine)

  const shot = shots.find(({ id }) => id === current) ?? shots[0]
  const reading = shot && readings.now.get(shot.id)
  const boxes = placed[shot?.shape ?? ""] ?? defaultBoxes(shot?.shape ?? "")
  const place = (next: Partial<Boxes>) => shot && lab.place(shot.shape, { ...boxes, ...next })
  const tally = tallyOf(shots, readings.now)
  const plainTally = tallyOf(shots, readings.now, readings.plain)
  const rest = reading && shot ? SLOTS.flatMap((_, slot) => (shot.truth[slot] === undefined && reading[slot].status !== "unknown" ? [slot] : [])) : []

  /** Si nadie acomodó los cuadros para esa forma de pantalla, se empieza por ahí. */
  function show(next: Shot) {
    setCurrent(next.id)
    setEditing(!placed[next.shape] && !isMeasured(next.shape))
  }

  async function add(files: File[]) {
    if (!files.length) return
    const first = await lab.add(files)
    if (first) show(first)
  }

  // Los cuadros de fábrica no sirven para todos los celulares: si casi no reconoce nada, toca acomodarlos.
  const misfit = !!shot && !!reading && !shot.stale && !placed[shot.shape] && reading.filter(({ status }) => status !== "unknown").length < FEW
  useEffect(() => {
    if (misfit) setEditing(true)
  }, [misfit, shot?.id])

  // Pegar una captura recién tomada, sin guardarla antes.
  const paste = useRef(add)
  paste.current = add
  useEffect(() => {
    if (!open) return
    const listen = (event: ClipboardEvent) => void paste.current([...(event.clipboardData?.files ?? [])])
    window.addEventListener("paste", listen)
    return () => window.removeEventListener("paste", listen)
  }, [open])

  const drop = {
    onDragOver: (event: DragEvent) => {
      event.preventDefault()
      setOver(true)
    },
    onDragLeave: () => setOver(false),
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      setOver(false)
      void add([...event.dataTransfer.files])
    },
  }

  const twin = GROUPS.find(({ key }) => key === group)
  const other = GROUPS.find(({ kind, side }) => kind === twin?.kind && side !== twin?.side)

  return (
    <section className="space-y-3 border-t border-admin-border pt-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold text-admin-text">Detección automática</h2>
        <Badge variant="outline">Opcional, en prueba</Badge>
      </div>
      <p className="max-w-prose text-sm leading-6 text-admin-muted">Sube capturas de la selección de personajes y revisa si los reconoce bien. No cambia nada de tu transmisión.</p>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}><ImagePlus /> Probar con imágenes</Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="h-[calc(100dvh-2rem)] max-w-6xl">
          <DialogHeader>
            <DialogTitle>Probar la detección del draft</DialogTitle>
            <DialogDescription>Las capturas se leen en esta computadora y no se envían. Solo se guarda el recorte de cada personaje que corriges, para reconocerlo mejor la próxima vez. Skins: MLBBDex.</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-5">
            <input
              ref={input}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(event) => {
                void add([...(event.target.files ?? [])])
                event.target.value = ""
              }}
            />
            {lab.error && <p role="alert" className="text-sm text-admin-danger">{lab.error}</p>}

            {!shot && (
              <div {...drop} className={cn("grid min-h-64 place-items-center rounded-md border border-dashed p-6 text-center transition-colors duration-150", over ? "border-admin-accent bg-admin-row" : "border-admin-border-strong")}>
                <div className="max-w-md space-y-3">
                  <p className="text-sm text-admin-text">Suelta aquí tus capturas, pégalas o elige los archivos.</p>
                  <p className="text-[13px] leading-5 text-admin-muted">Sirven mejor con el draft completo, y de partidas distintas en las que se repitan algunos personajes.</p>
                  <Button type="button" onClick={() => input.current?.click()}><ImagePlus /> Elegir imágenes</Button>
                </div>
              </div>
            )}

            {shot && (
              <>
                <div {...drop} className={cn("flex flex-wrap items-center gap-2 rounded-md", over && "bg-admin-row")}>
                  {shots.map((item, index) => (
                    <div key={item.id} className="relative">
                      <button
                        type="button"
                        aria-pressed={item === shot}
                        aria-label={`Captura ${index + 1}: ${item.name}`}
                        onClick={() => show(item)}
                        className="block h-14 w-24 overflow-hidden rounded-md border-2 border-admin-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-text aria-pressed:border-admin-accent"
                      >
                        <img src={item.url} alt="" className="h-full w-full object-cover" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Quitar la captura ${index + 1}`}
                        onClick={() => lab.remove(item.id)}
                        className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full border border-admin-border-strong bg-admin-raised text-admin-muted hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" className="h-14 md:h-14" onClick={() => input.current?.click()}><ImagePlus /> Agregar</Button>
                </div>

                <div className="space-y-3">
                  <DetectBoxes
                    src={shot.url}
                    width={shot.image.naturalWidth}
                    height={shot.image.naturalHeight}
                    boxes={boxes}
                    editing={editing}
                    active={group}
                    onActive={setGroup}
                    onCommit={(key, box) => place({ [key]: box })}
                  />
                  {editing ? (
                    <div className="space-y-3">
                      {misfit && <p role="alert" className="text-sm text-admin-warning">Reconoció muy pocos: parece que los cuadros no calzan con esta pantalla.</p>}
                      <p className="text-sm text-admin-muted">Arrastra cada zona hasta que sus 5 cuadros caigan justo sobre los personajes. Estírala desde las esquinas. Solo se hace una vez por cada tipo de pantalla.</p>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                        <FilterTabs label="Zona" value={group} options={GROUP_OPTIONS} onChange={setGroup} />
                        <label className="flex items-center gap-2 text-[13px] text-admin-muted">
                          Separación
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.02}
                            value={boxes[group].gap}
                            onChange={(event) => place({ [group]: { ...boxes[group], gap: Number(event.target.value) } })}
                            className="w-32 accent-[rgb(var(--admin-accent))]"
                          />
                        </label>
                        {other && <Button type="button" variant="outline" size="sm" onClick={() => place({ [other.key]: mirrorBox(boxes[group]) })}>Copiar a {other.label.toLowerCase()}</Button>}
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            if (!placed[shot.shape]) place({})
                            setEditing(false)
                          }}
                        >
                          Listo
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>Acomodar los cuadros</Button>
                  )}
                </div>

                {reading && shot.scans ? (
                  <div className={cn("space-y-4 transition-opacity duration-150", shot.stale && "opacity-50")}>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                      <Button type="button" disabled={!rest.length || shot.stale} onClick={() => lab.review(shot, new Map(rest.map((slot) => [slot, reading[slot].slug])))}>
                        Los reconocidos están bien
                      </Button>
                      <div role="status" className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-admin-muted">
                        {tally.total === 0 ? (
                          <p>Corrige primero los que estén mal. Aquí verás cuántos acertó.</p>
                        ) : (
                          <>
                            <p><strong className="text-lg font-semibold tabular-nums text-admin-text">{tally.good} de {tally.total}</strong> bien</p>
                            <p>{tally.missed} sin reconocer</p>
                            <p className={tally.wrong ? "text-admin-danger" : undefined}>{count(tally.wrong, "equivocado", "equivocados")}</p>
                            <p>Sin lo aprendido: {plainTally.good} de {plainTally.total}</p>
                          </>
                        )}
                      </div>
                    </div>
                    {GROUPS.map(({ key, side, label }) => (
                      <section key={key} className="space-y-2">
                        <h3 className={cn("text-[13px] font-medium", side === "blue" ? "text-[#7fb0ff]" : "text-[#ff9aa1]")}>{label}</h3>
                        {key === "red-pick" && <p className="text-[13px] leading-5 text-admin-muted">El juego no muestra los roles del equipo rival.</p>}
                        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                          {SLOTS.map((slot, at) =>
                            slot.key === key && shot.scans ? (
                              <DetectSlot
                                key={slot.index}
                                label={`${label} ${slot.index + 1}`}
                                thumb={shot.scans[at].thumb}
                                reading={reading[at]}
                                truth={shot.truth[at]}
                                heroes={heroes}
                                onTruth={(slug) => lab.review(shot, new Map([[at, slug]]))}
                              />
                            ) : null,
                          )}
                        </ul>
                      </section>
                    ))}
                  </div>
                ) : (
                  !lab.error && <p className="flex items-center gap-2 text-sm text-admin-muted"><Loader2 className="h-4 w-4 animate-spin" /> Leyendo la captura…</p>
                )}
              </>
            )}

            {lessons.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 border-t border-admin-border pt-4">
                <p className="text-sm text-admin-muted">
                  Aprendió {count(lessons.length, "recorte", "recortes")} de {count(new Set(lessons.map(({ slug }) => slug)).size, "personaje", "personajes")}.
                </p>
                {taught && <Button type="button" variant="ghost" size="sm" onClick={() => setAskForget(true)}>Borrar lo que enseñé</Button>}
              </div>
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>

      <ModalDelete
        isOpen={askForget}
        onClose={() => setAskForget(false)}
        onSuccess={() => {
          setAskForget(false)
          lab.forget()
        }}
        title="¿Borrar lo que enseñaste?"
        description="Se olvidan los personajes que confirmaste, también en el servidor, y se reinicia la revisión. Las capturas abiertas y la posición de los cuadros se quedan."
        confirmLabel="Borrar"
      />
    </section>
  )
}

export default DetectLab
