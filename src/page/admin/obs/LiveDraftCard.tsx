import { useState } from "react"
import { ListChecks, Settings2 } from "lucide-react"
import { GROUPS, SLOTS } from "@/broadcast/boxes"
import type { DeskEvent } from "@/broadcast/types"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { obsConnected } from "@/ia/obs"
import { cn } from "@/lib/utils"
import DetectSlot from "./DetectSlot"
import type { Heroes } from "./HeroSearch"
import LiveDraftSetup from "./LiveDraftSetup"
import type { DraftMemory } from "./useDraftMemory"
import type { LiveDraft, LivePhase } from "./useLiveDraft"

const NOTE: Record<LivePhase, string> = {
  off: "Lee la selección de personajes desde OBS y llena el draft sola. Si no reconoce a alguien, te pregunta y lo aprende.",
  loading: "Preparando las imágenes de los personajes…",
  waiting: "Lista. Empezará a leer cuando el juego muestre la selección de personajes.",
  reading: "Leyendo el draft. Lo que cambies a mano no se toca.",
  other: "El juego muestra otro draft y la mesa todavía tiene el anterior.",
  offline: "Se perdió la conexión con OBS. Reintentando…",
  source: "OBS no da la imagen del juego. Revisa que la fuente siga en OBS.",
}
const TROUBLE: LivePhase[] = ["other", "offline", "source"]

type Props = { live: LiveDraft; memory: DraftMemory; heroes: Heroes; send: (event: DeskEvent) => Promise<boolean> }

function LiveDraftCard({ live, memory, heroes, send }: Props) {
  const [setup, setSetup] = useState(false)
  const [review, setReview] = useState(false)
  const [askClear, setAskClear] = useState(false)
  const { on, phase, tracks } = live

  function toggle(next: boolean) {
    if (!next) return live.stop()
    if (obsConnected() && live.source) live.start()
    else setSetup(true)
  }

  return (
    <section className="space-y-3 rounded-md border border-admin-border bg-admin-surface p-4">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <h2 id="live-draft" className="text-sm font-semibold text-admin-text">Detección automática</h2>
          <p role="status" className={cn("text-sm leading-6", TROUBLE.includes(phase) ? "text-admin-warning" : "text-admin-muted")}>{NOTE[phase]}</p>
          {memory.error && <p role="alert" className="text-sm text-admin-danger">{memory.error}</p>}
        </div>
        <Switch aria-labelledby="live-draft" checked={on} onCheckedChange={toggle} className="mt-0.5" />
      </div>
      <div className="flex flex-wrap gap-2">
        {phase === "other" && <Button type="button" size="sm" onClick={() => setAskClear(true)}>Vaciar y leer este draft</Button>}
        {tracks && <Button type="button" variant="outline" size="sm" onClick={() => setReview(true)}><ListChecks /> Revisar lo leído</Button>}
        <Button type="button" variant="outline" size="sm" onClick={() => setSetup(true)}><Settings2 /> Configurar</Button>
      </div>

      <LiveDraftSetup open={setup} onClose={() => setSetup(false)} live={live} memory={memory} />

      <Dialog open={review && !!tracks} onOpenChange={setReview}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Lo que se leyó del juego</DialogTitle>
            <DialogDescription>Si alguno está mal, corrígelo con el lápiz: cambia en la mesa y se aprende para la próxima.</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-4">
            {tracks && GROUPS.map(({ key, side, label }) => (
              <section key={key} className="space-y-2">
                <h3 className={cn("text-[13px] font-medium", side === "blue" ? "text-[#7fb0ff]" : "text-[#ff9aa1]")}>{label}</h3>
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {SLOTS.map((slot, at) =>
                    slot.key === key ? (
                      <DetectSlot
                        key={slot.index}
                        label={`${label} ${slot.index + 1}`}
                        thumb={tracks[at].scan.thumb}
                        reading={tracks[at].reading}
                        truth={undefined}
                        heroes={heroes}
                        onTruth={(slug) => live.answer({ slot: at, scan: tracks[at].scan }, slug)}
                      />
                    ) : null,
                  )}
                </ul>
              </section>
            ))}
          </DialogBody>
        </DialogContent>
      </Dialog>

      <ModalDelete
        isOpen={askClear}
        onClose={() => setAskClear(false)}
        onSuccess={() => {
          setAskClear(false)
          void send({ type: "clear" })
        }}
        title="¿Vaciar el draft anterior?"
        description="Se quitan los bans y los personajes de la mesa para leer los nuevos. Si te falta guardar la partida anterior, hazlo antes en Cierre."
        confirmLabel="Vaciar y leer"
      />
    </section>
  )
}

export default LiveDraftCard
