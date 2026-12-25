import { useEffect, useMemo, useRef, useState } from "react"
import { Plus, Search } from "lucide-react"
import { sameSlot, type DraftSlot } from "@/broadcast/steps"
import { LANE_LABEL, LANES, SIDES, type DeskState, type HeroCard, type Lane } from "@/broadcast/types"
import FilterTabs from "@/components/admin/FilterTabs"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const LANE_OPTIONS: { value: Lane | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  ...LANES.map((lane) => ({ value: lane, label: LANE_LABEL[lane] })),
]

/** Sin tildes, espacios ni signos: "yi sun shin" encuentra a Yi Sun-shin. */
const plain = (text: string) => text.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase()

const KINDS = ["ban", "pick"] as const

type Props = {
  open: boolean
  desk: DeskState
  heroes: HeroCard[]
  heroOf: (slot: DraftSlot) => HeroCard | undefined
  /** Lugar que se está eligiendo. */
  active: DraftSlot | null
  taken: ReadonlySet<string>
  onSlot: (slot: DraftSlot) => void
  onOpenChange: (open: boolean) => void
  onPick: (slug: string | null) => void
}

/** Llenar el draft: al tocar un personaje pasa solo al turno siguiente. */
function HeroPicker({ open, desk, heroes, heroOf, active: given, taken, onSlot, onOpenChange, onPick }: Props) {
  const [query, setQuery] = useState("")
  const [lane, setLane] = useState<Lane | "all">("all")
  // Mientras se cierra conserva el lugar que mostraba.
  const last = useRef<DraftSlot>({ side: "blue", kind: "ban", index: 0 })
  if (given) last.current = given
  const active = last.current
  const current = heroOf(active)
  const teamName = (side: DraftSlot["side"]) => desk.teams[side].name || (side === "blue" ? "Azul" : "Rojo")
  const labelOf = ({ side, kind, index }: DraftSlot) =>
    kind === "ban" ? `Ban ${index + 1}` : `Personaje de ${desk.teams[side].players[index]?.nick || LANE_LABEL[desk.teams[side].players[index]?.lane ?? "exp"]}`

  const visible = useMemo(() => {
    const text = plain(query)
    return heroes
      .filter((hero) => (lane === "all" || hero.lanes.includes(lane)) && plain(hero.name).includes(text))
      // Primero los que empiezan con lo escrito.
      .sort((a, b) => Number(plain(b.name).startsWith(text)) - Number(plain(a.name).startsWith(text)))
  }, [heroes, lane, query])
  const first = visible.find((hero) => !taken.has(hero.slug))

  // Cada lugar empieza sin búsqueda; la línea se conserva mientras está abierto.
  useEffect(() => setQuery(""), [open, active.side, active.kind, active.index])
  useEffect(() => {
    if (open) setLane("all")
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Alto fijo: al filtrar, el diálogo no salta. */}
      <DialogContent className="h-[min(50rem,calc(100dvh-2rem))] max-w-4xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>
            {labelOf(active)}, <span className={active.side === "blue" ? "text-[#7fb0ff]" : "text-[#ff9aa1]"}>{teamName(active.side)}</span>
          </DialogTitle>
        </DialogHeader>
        <div className="shrink-0 space-y-3 border-b border-admin-border px-5 pb-3 pt-4">
          <div className="grid gap-x-6 sm:grid-cols-2">
            {SIDES.map((side) => (
              // En el celular solo cabe el equipo que está eligiendo.
              <div key={side} role="group" aria-label={teamName(side)} className={cn("min-w-0 space-y-1.5", side !== active.side && "max-sm:hidden")}>
                <p className="truncate text-[13px] font-medium text-admin-text max-sm:hidden">{teamName(side)}</p>
                {KINDS.map((kind) => (
                  <div key={kind} className="flex items-center gap-1.5">
                    <span className="w-10 shrink-0 text-[12px] text-admin-muted">{kind === "ban" ? "Bans" : "Picks"}</span>
                    {[0, 1, 2, 3, 4].map((index) => {
                      const slot: DraftSlot = { side, kind, index }
                      const hero = heroOf(slot)
                      return (
                        <button
                          key={index}
                          type="button"
                          aria-pressed={sameSlot(slot, active)}
                          aria-label={`${labelOf(slot)}: ${hero?.name ?? "vacío"}`}
                          onClick={() => onSlot(slot)}
                          className="grid h-10 w-10 place-items-center overflow-hidden rounded-md border-2 border-admin-border bg-admin-input text-admin-muted transition-colors duration-150 hover:border-admin-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-text aria-pressed:border-admin-accent"
                        >
                          {hero ? <img src={hero.iconUrl} alt="" className={cn("h-full w-full object-cover", kind === "ban" && "grayscale")} /> : <Plus className="h-4 w-4" />}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
              <Input
                value={query}
                placeholder="Buscar personaje"
                aria-label="Buscar personaje"
                autoComplete="off"
                autoFocus
                className="pl-9"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || !query.trim() || !first) return
                  event.preventDefault()
                  onPick(first.slug)
                }}
              />
            </div>
            {current && <Button type="button" variant="outline" className="h-11 md:h-10" onClick={() => onPick(null)}>Quitar a {current.name}</Button>}
          </div>
          <FilterTabs label="Línea" value={lane} options={LANE_OPTIONS} onChange={setLane} />
        </div>
        <DialogBody className="pt-4">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-x-2 gap-y-3 sm:grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))]">
            {visible.map((hero) => {
              const blocked = taken.has(hero.slug)
              const chosen = hero.slug === current?.slug
              return (
                <li key={hero.slug}>
                  <button
                    type="button"
                    disabled={blocked}
                    aria-pressed={chosen}
                    aria-label={blocked ? `${hero.name}, ya está en el draft` : hero.name}
                    onClick={() => onPick(hero.slug)}
                    className="group block w-full rounded-md text-center focus-visible:outline-none disabled:cursor-not-allowed"
                  >
                    <span
                      className={cn(
                        "relative block aspect-square overflow-hidden rounded-md border-2 border-transparent bg-admin-input transition-colors duration-150 group-hover:border-admin-muted group-focus-visible:border-admin-text group-disabled:border-transparent",
                        chosen && "border-admin-accent",
                        query.trim() && hero === first && "border-admin-accent",
                      )}
                    >
                      <img src={hero.iconUrl} alt="" width={128} height={128} decoding="async" className={cn("h-full w-full object-cover", blocked && "opacity-30 grayscale")} />
                      {blocked && <span className="absolute inset-x-0 bottom-0 bg-admin-bg/80 py-0.5 text-[11px] text-admin-muted">En uso</span>}
                    </span>
                    <span className={cn("mt-1 block truncate text-[12px] leading-4", blocked ? "text-admin-muted" : "text-admin-text")}>{hero.name}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          {visible.length === 0 && <p className="py-8 text-center text-sm text-admin-muted">Ningún personaje coincide. Prueba con otra línea.</p>}
        </DialogBody>
        <p className="hidden shrink-0 border-t border-admin-border px-5 py-2.5 text-[13px] text-admin-muted md:block">
          {first && query.trim() ? `Enter elige a ${first.name}.` : "Escribe un nombre y presiona Enter."}
        </p>
      </DialogContent>
    </Dialog>
  )
}

export default HeroPicker
