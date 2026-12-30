import { useRef } from "react"
import { SLOTS } from "@/broadcast/boxes"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import HeroSearch, { type Heroes } from "./HeroSearch"
import type { Ask, LiveDraft } from "./useLiveDraft"

/** Aparece solo cuando la detección no está segura de un personaje. La respuesta se aprende. */
function DraftAsk({ live, heroes }: { live: LiveDraft; heroes: Heroes }) {
  const { asks } = live
  // Mientras se cierra conserva lo que mostraba.
  const last = useRef<Ask | null>(null)
  if (asks[0]) last.current = asks[0]
  const ask = last.current
  if (!ask) return null

  const { slot, scan, reading } = ask
  const { side, kind, index } = SLOTS[slot]
  const near = reading.guesses.flatMap(({ slug }) => heroes.map.get(slug) ?? [])
  const likely = reading.status === "doubt" ? near[0] : undefined
  const pick = (slug: string) => asks[0] && live.answer(asks[0], slug)

  return (
    <Dialog open={asks.length > 0} onOpenChange={(open) => !open && live.skip(asks)}>
      <DialogContent data-draft-ask className="h-[min(42rem,calc(100dvh-2rem))] max-w-xl" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>
            {likely ? `¿Es ${likely.name}?` : "¿Quién es?"} {kind === "ban" ? "Ban" : "Personaje"} {index + 1},{" "}
            <span className={side === "blue" ? "text-[#7fb0ff]" : "text-[#ff9aa1]"}>{side === "blue" ? "azul" : "rojo"}</span>
          </DialogTitle>
          <DialogDescription>
            {likely ? "No está del todo seguro. Confírmalo o elige al correcto." : "No lo reconoció. Elige quién es."} La próxima vez ya lo sabrá.
          </DialogDescription>
        </DialogHeader>
        <div key={`${slot}:${asks.length}`} className="flex min-h-0 flex-1 flex-col gap-4 px-5 py-4">
          <div className="flex shrink-0 items-stretch gap-3">
            <figure className="min-w-0 flex-1">
              <img src={scan.thumb} alt="Lo que se ve en el juego" className="h-28 w-full rounded-md bg-admin-input object-contain" />
              <figcaption className="mt-1 text-center text-[12px] leading-4 text-admin-muted">En el juego</figcaption>
            </figure>
            {near.map((hero) => (
              <button
                key={hero.slug}
                type="button"
                onClick={() => pick(hero.slug)}
                className="w-20 shrink-0 rounded-md text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-text max-sm:w-16"
              >
                <span className={cn("block overflow-hidden rounded-md border-2 bg-admin-input transition-colors duration-150 hover:border-admin-text", hero === likely ? "border-admin-accent" : "border-admin-border")}>
                  <img src={hero.iconUrl} alt="" className="aspect-square w-full object-cover" />
                </span>
                <span className="mt-1 block truncate text-[12px] leading-4 text-admin-text">{hero.name}</span>
              </button>
            ))}
          </div>
          <HeroSearch heroes={heroes} emptyLabel="No hay nadie" gridClass="grid-cols-4 sm:grid-cols-7" onPick={pick} />
        </div>
        <DialogFooter className="items-center sm:justify-between">
          <p className="text-[13px] text-admin-muted">{asks.length > 1 ? `Faltan ${asks.length} por confirmar.` : "Mientras tanto, la lectura sigue."}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => live.skip(asks)}>Después</Button>
            {likely && <Button type="button" onClick={() => pick(likely.slug)}>Sí, es {likely.name}</Button>}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DraftAsk
