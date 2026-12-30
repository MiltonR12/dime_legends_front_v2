import { useState } from "react"
import { Check, Pencil } from "lucide-react"
import { LANE_LABEL } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { EMPTY, type Reading } from "@/ia/reader"
import { cn } from "@/lib/utils"
import HeroSearch, { type Heroes } from "./HeroSearch"

const nameOf = (heroes: Heroes, slug: string) => (slug === EMPTY ? "Vacío" : heroes.map.get(slug)?.name ?? slug)

/** Decir quién está de verdad en el lugar. Primero salen los que más se parecen. */
function Correct({ label, heroes, guesses, onPick }: { label: string; heroes: Heroes; guesses: string[]; onPick: (slug: string) => void }) {
  const [open, setOpen] = useState(false)
  const pick = (slug: string) => {
    setOpen(false)
    onPick(slug)
  }
  return (
    // `modal`: sin esto, la rueda del ratón no mueve la lista cuando está encima de un diálogo.
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Corregir ${label}`}><Pencil /></Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex max-h-80 w-72 flex-col gap-3 p-3">
        <HeroSearch heroes={heroes} first={guesses} autoFocus onPick={pick} />
      </PopoverContent>
    </Popover>
  )
}

type Props = {
  label: string
  thumb: string
  reading: Reading
  /** Quién estaba de verdad, si ya se revisó. */
  truth: string | undefined
  heroes: Heroes
  onTruth: (slug: string) => void
}

/** Un lugar del draft: el recorte de la captura, lo que se leyó y si estuvo bien. */
function DetectSlot({ label, thumb, reading, truth, heroes, onTruth }: Props) {
  const unknown = reading.status === "unknown"
  const read = nameOf(heroes, reading.slug)
  const good = truth !== undefined && !unknown && truth === reading.slug
  const shown = truth ?? (unknown ? undefined : reading.slug)
  const icon = shown ? heroes.map.get(shown)?.iconUrl : undefined

  const [note, tone] =
    truth === undefined
      ? unknown
        ? ["No lo reconoce", "text-admin-muted"]
        : reading.status === "sure"
          ? ["Seguro", "text-admin-text"]
          : ["Con dudas", "text-admin-warning"]
      : good
        ? ["Bien", "text-admin-success"]
        : unknown
          ? ["No lo reconoció", "text-admin-warning"]
          : [`Leyó ${read}`, "text-admin-danger"]

  return (
    <li className={cn("min-w-0 space-y-1.5 rounded-md border bg-admin-surface p-2", truth === undefined ? "border-admin-border" : good ? "border-admin-success/50" : unknown ? "border-admin-warning/50" : "border-admin-danger/60")}>
      <div className="flex gap-2">
        <img src={thumb} alt={`${label} en la captura`} className="h-14 min-w-0 flex-1 rounded-sm bg-admin-input object-contain" />
        <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-sm bg-admin-input text-admin-muted">
          {icon ? <img src={icon} alt="" className="h-full w-full object-cover" /> : <span aria-hidden>{shown === EMPTY ? "" : "?"}</span>}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-admin-text">{shown ? nameOf(heroes, shown) : `¿${read}?`}</span>
          <span className={cn("block truncate text-[13px] leading-5", tone)}>{note}</span>
          {reading.lane && <span className="block truncate text-[13px] leading-5 text-admin-muted">Rol: {LANE_LABEL[reading.lane]}</span>}
        </span>
        <span className="flex shrink-0">
          {truth === undefined && (
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`${label}: sí es ${read}`} onClick={() => onTruth(reading.slug)}><Check /></Button>
          )}
          <Correct label={label} heroes={heroes} guesses={reading.guesses.map(({ slug }) => slug)} onPick={onTruth} />
        </span>
      </div>
    </li>
  )
}

export default DetectSlot
