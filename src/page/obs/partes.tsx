import { useEffect, useState } from "react"
import { winsNeeded, type DeskCaster, type DeskSponsor, type DeskState, type HeroCard, type ScreenBattle, type Side } from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { Escudo, Panel, Placa, Texto } from "./Lienzo"

export type ScreenProps = {
  state: DeskState
  heroes: Map<string, HeroCard>
  battles: ScreenBattle[]
}

/** Hora actual, renovada mientras haga falta. */
export function useNow(active: boolean, every = 250) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), every)
    return () => window.clearInterval(id)
  }, [active, every])
  return now
}

/** Nombre del torneo y fase. */
export function Cabecera({ state, className }: { state: DeskState; className?: string }) {
  const { name, stage, brandUrl } = state.tournament
  return (
    <Panel turn={0} className={cn("flex items-center gap-7 px-10 py-4", className)}>
      {brandUrl && <img src={brandUrl} alt="" className="h-20 max-w-[220px] shrink-0 object-contain" />}
      <div className="min-w-0 flex-1">
        <Texto size={44} align={brandUrl ? "left" : "center"}>{name}</Texto>
        {stage && <Texto size={27} align={brandUrl ? "left" : "center"} className="ov-acento">{stage}</Texto>}
      </div>
    </Panel>
  )
}

/** Cuadros de partidas ganadas. */
export function Ganadas({ state, side, size = 26 }: { state: DeskState; side: Side; size?: number }) {
  const { bestOf, score } = state.series
  if (bestOf === 1) return null
  const total = winsNeeded(bestOf)
  return (
    <div className={cn("flex gap-2", side === "blue" && "flex-row-reverse")} role="img" aria-label={`${score[side]} de ${total}`}>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          style={{
            width: size,
            height: size,
            background: index < score[side] ? "var(--ac)" : "transparent",
            border: `4px solid ${index < score[side] ? "var(--ac)" : "currentColor"}`,
          }}
        />
      ))}
    </div>
  )
}

export function PlacaEquipo({ state, side, size = 56, className, turn = 1 }: { state: DeskState; side: Side; size?: number; className?: string; turn?: number }) {
  const team = state.teams[side]
  const red = side === "red"
  return (
    <Placa tone={side} turn={turn} from={red ? "der" : "izq"} className={cn("gap-7 px-14", red && "flex-row-reverse", className)}>
      <Escudo team={team} size={size * 1.7} />
      <Texto size={size} align={red ? "right" : "left"} className="flex-1">{team.name}</Texto>
    </Placa>
  )
}

/** Un patrocinador a la vez, cambia solo. */
export function Patrocinador({ sponsors, className, every = 8000 }: { sponsors: DeskSponsor[]; className?: string; every?: number }) {
  const shown = sponsors.filter((sponsor) => sponsor.logoUrl || sponsor.name)
  const now = useNow(shown.length > 1, 1000)
  // Va con la hora y no con un contador: todas las pantallas muestran el mismo.
  const sponsor = shown[Math.floor(now / every) % Math.max(1, shown.length)]
  if (!sponsor) return null
  return (
    <Panel small key={sponsor.id} turn={0} className={cn("grid place-items-center px-6 py-3", className)}>
      <LogoPatrocinador sponsor={sponsor} />
    </Panel>
  )
}

function LogoPatrocinador({ sponsor }: { sponsor: DeskSponsor }) {
  return sponsor.logoUrl ? (
    <img src={sponsor.logoUrl} alt={sponsor.name} className="max-h-full max-w-full object-contain" />
  ) : (
    <Texto size={34} align="center" className="w-full">{sponsor.name}</Texto>
  )
}

const PER_PAGE = 4

/** Franja de patrocinadores: hasta cuatro a la vez y rota si hay más. */
export function Patrocinadores({ sponsors, className }: { sponsors: DeskSponsor[]; className?: string }) {
  const shown = sponsors.filter((sponsor) => sponsor.logoUrl || sponsor.name)
  const pages = Math.ceil(shown.length / PER_PAGE)
  const now = useNow(pages > 1, 1000)
  if (!shown.length) return null
  const page = Math.floor(now / 9000) % pages
  return (
    <div key={page} className={cn("flex justify-center gap-6", className)}>
      {shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map((sponsor, index) => (
        <Panel small key={sponsor.id} turn={index} className="grid h-24 w-[400px] place-items-center px-8 py-3">
          <LogoPatrocinador sponsor={sponsor} />
        </Panel>
      ))}
    </div>
  )
}

export function Narradores({ casters, className }: { casters: DeskCaster[]; className?: string }) {
  const named = casters.filter((caster) => caster.name)
  if (!named.length) return null
  return (
    <div className={cn("flex justify-center gap-5", className)}>
      {named.slice(0, 4).map((caster, index) => (
        <Panel small key={caster.id} turn={index + 4} className="min-w-[220px] max-w-[400px] px-8 py-3">
          <Texto size={34} align="center">{caster.name}</Texto>
          {caster.role && <Texto size={20} align="center" className="ov-suave">{caster.role}</Texto>}
        </Panel>
      ))}
    </div>
  )
}

export const minutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

export const thousands = (value: number) => (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value))
