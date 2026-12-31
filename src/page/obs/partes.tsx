import { createContext, useContext, useEffect, useState } from "react"
import { Mic } from "lucide-react"
import { winsNeeded, type DeskCaster, type DeskSponsor, type DeskState, type HeroCard, type ScreenBattle, type Side } from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { Escudo, Panel, Placa, Texto } from "./Lienzo"

export type ScreenProps = {
  state: DeskState
  heroes: Map<string, HeroCard>
  battles: ScreenBattle[]
}

/** Muestra de la galería: sin relojes. La vista previa de la mesa sí los lleva. */
export const Quieto = createContext(false)

/** Hora actual, renovada mientras haga falta. */
export function useNow(wanted: boolean, every = 250) {
  const active = !useContext(Quieto) && wanted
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
    <Panel turn={0} className={cn("ov-medio flex items-center gap-7 px-10 py-4", className)}>
      {brandUrl && <img src={brandUrl} alt="" className="h-20 max-w-[220px] shrink-0 object-contain" />}
      <div className="min-w-0 flex-1">
        <Texto size={44} lines={2} height={76} align={brandUrl ? "left" : "center"}>{name}</Texto>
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
            background: index < score[side] ? `var(--gana-${side})` : "transparent",
            border: `4px solid ${index < score[side] ? `var(--gana-${side})` : "currentColor"}`,
          }}
        />
      ))}
    </div>
  )
}

type PlacaEquipoProps = { state: DeskState; side: Side; size?: number; className?: string; turn?: number; /** Con las partidas ganadas, y la inicial si el equipo no tiene escudo. */ full?: boolean }

export function PlacaEquipo({ state, side, size = 56, className, turn = 1, full = false }: PlacaEquipoProps) {
  const team = state.teams[side]
  const red = side === "red"
  return (
    <Placa tone={side} turn={turn} from={red ? "der" : "izq"} className={cn("gap-7 px-14", red && "flex-row-reverse", className)}>
      <Escudo team={team} size={size * 1.7} initial={full} />
      <Texto size={size} lines={2} height={size * 1.9} align={red ? "right" : "left"} className="flex-1">{team.name}</Texto>
      {full && <Ganadas state={state} side={side} />}
    </Placa>
  )
}

/** Escudo grande con el nombre debajo. */
export function BloqueEquipo({ state, side, logo, size, height, turn = 1, className }: { state: DeskState; side: Side; logo: number; size: number; /** Alto para el nombre. */ height: number; turn?: number; className?: string }) {
  const team = state.teams[side]
  return (
    <Placa small tone={side} turn={turn} from={side === "red" ? "der" : "izq"} className={cn("ov-bloque shrink-0 flex-col justify-center gap-5 px-9", className)}>
      <Escudo team={team} size={logo} initial />
      <Texto size={size} align="center" lines={3} height={height} className="w-full shrink-0">{team.name || "Por definir"}</Texto>
      <Ganadas state={state} side={side} size={24} />
    </Placa>
  )
}

/** Un patrocinador a la vez, cambia solo. El cuadro se queda quieto: así nunca deja ver lo que tapa. */
export function Patrocinador({ sponsors, className, every = 8000 }: { sponsors: DeskSponsor[]; className?: string; every?: number }) {
  const shown = sponsors.filter((sponsor) => sponsor.logoUrl || sponsor.name)
  const now = useNow(shown.length > 1, 1000)
  // Va con la hora y no con un contador: todas las pantallas muestran el mismo.
  const sponsor = shown[Math.floor(now / every) % Math.max(1, shown.length)]
  if (!sponsor) return null
  return (
    <Panel small turn={0} className={cn("flex items-center justify-center px-6 py-3", className)}>
      <span key={sponsor.id} className="ov-cambia flex h-full min-w-0 flex-1 items-center justify-center">
        <LogoPatrocinador sponsor={sponsor} />
      </span>
    </Panel>
  )
}

/** Entero y tan grande como deje su caja, que siempre lleva alto fijo: con un alto libre, el logo se corta. */
function LogoPatrocinador({ sponsor }: { sponsor: DeskSponsor }) {
  return sponsor.logoUrl ? (
    <img src={sponsor.logoUrl} alt={sponsor.name} className="h-full max-w-full rounded-lg object-contain" />
  ) : (
    <Texto size={34} align="center" className="w-full">{sponsor.name}</Texto>
  )
}

const DURACION_ANUNCIO = 10_000
const INTERVALO_ANUNCIO = 60_000

/** El ciclo empieza al entrar al marcador o al agregar la primera marca. */
export function FranjaPatrocinio({ sponsors }: { sponsors: DeskSponsor[] }) {
  const shown = sponsors.filter((sponsor) => sponsor.logoUrl || sponsor.name.trim())
  return shown.length ? <Anuncio sponsors={shown} /> : null
}

function Anuncio({ sponsors }: { sponsors: DeskSponsor[] }) {
  const still = useContext(Quieto)
  const [turn, setTurn] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (still) return
    const hide = () => setVisible(false)
    let timeout = window.setTimeout(hide, DURACION_ANUNCIO)
    const interval = window.setInterval(() => {
      setTurn((current) => current + 1)
      setVisible(true)
      timeout = window.setTimeout(hide, DURACION_ANUNCIO)
    }, INTERVALO_ANUNCIO)
    return () => {
      window.clearInterval(interval)
      window.clearTimeout(timeout)
    }
  }, [still])

  if (!still && !visible) return null
  const sponsor = sponsors[still ? 0 : turn % sponsors.length]

  return (
    <aside aria-label="Patrocinio" className="ov-franja" data-quieto={still || undefined}>
      <div key={sponsor.id} className="ov-cambia flex h-full items-center justify-center gap-8 px-12">
        <span className="ov-franja-etiqueta shrink-0">Con el apoyo de</span>
        {sponsor.logoUrl && (
          <img src={sponsor.logoUrl} alt={sponsor.name ? "" : "Logo del patrocinador"} className="h-[74px] max-w-[300px] shrink-0 object-contain" />
        )}
        {sponsor.name && (
          <Texto size={36} className="max-w-[480px]">{sponsor.name}</Texto>
        )}
        {sponsor.message?.trim() && (
          <Texto size={30} lines={2} height={80} className="ov-franja-mensaje max-w-[820px]">{sponsor.message}</Texto>
        )}
      </div>
    </aside>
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
        <Panel small key={sponsor.id} turn={index} className={cn("flex h-[136px] max-w-[400px] items-center justify-center py-3", sponsor.logoUrl ? "min-w-[180px] px-6" : "min-w-[300px] px-9")}>
          <LogoPatrocinador sponsor={sponsor} />
        </Panel>
      ))}
    </div>
  )
}

/** Quiénes narran, en una sola franja. */
export function Narradores({ casters, className }: { casters: DeskCaster[]; className?: string }) {
  const named = casters.filter((caster) => caster.name).slice(0, 4)
  if (!named.length) return null
  return (
    <Panel small turn={4} className={cn("flex items-stretch", className)}>
      <Placa small tone="accent" className="ov-etiqueta w-[84px] shrink-0 justify-center"><Mic size={44} strokeWidth={2.4} /></Placa>
      {named.map((caster, index) => (
        <div key={caster.id} className="flex min-w-[200px] max-w-[360px] flex-col justify-center px-8" style={{ borderLeft: index ? "3px solid var(--li)" : undefined }}>
          <Texto size={named.length > 2 ? 38 : 46}>{caster.name}</Texto>
          {caster.role && <Texto size={26} className="ov-acento">{caster.role}</Texto>}
        </div>
      ))}
    </Panel>
  )
}

/** Narradores y patrocinadores al pie de una pantalla. */
export function Pie({ state, className }: { state: DeskState; className?: string }) {
  return (
    <div className={cn("flex h-[136px] items-stretch justify-center gap-6", className)}>
      <Narradores casters={state.casters} />
      <Patrocinadores sponsors={state.sponsors} />
    </div>
  )
}

/**
 * Bloque opaco de la esquina, del tamaño del minimapa: tapa la cámara y la repetición que el juego muestra a
 * quien transmite, y termina justo antes de la lista de jugadores. Va pegado al borde para que no asome nada.
 */
export function Esquina({ state }: { state: DeskState }) {
  const casters = state.casters.filter((caster) => caster.name).slice(0, 4)
  const { name, brandUrl, logoUrl } = state.tournament
  const tournament = { id: "torneo", name, logoUrl: brandUrl || logoUrl }
  const crowded = casters.length > 2
  return (
    <div className="absolute right-0 top-0 flex h-[340px] w-[420px] flex-col gap-3 p-3.5" style={{ background: "var(--su)" }}>
      <Patrocinador sponsors={[tournament]} className="min-h-0 w-full flex-1 !p-4" />
      {casters.length > 0 && (
        <Panel small turn={1} className={cn("grid shrink-0 items-center gap-x-4 px-5 py-2", casters.length > 1 && "grid-cols-2")}>
          {casters.map((caster) => (
            <div key={caster.id} className="min-w-0 text-center">
              <Texto size={crowded ? 26 : 34} align="center">{caster.name}</Texto>
              {caster.role && <Texto size={crowded ? 16 : 20} align="center" className="ov-acento">{caster.role}</Texto>}
            </div>
          ))}
        </Panel>
      )}
    </div>
  )
}

/** Partida que se está jugando: las guardadas más una, salvo que la actual ya esté guardada. */
export const gameNumber = ({ series, result }: DeskState) => Math.max(1, series.games.length + (result.gameId ? 0 : 1))

export const gameLabel = (state: DeskState) =>
  state.series.bestOf === 1 ? "Partida única" : `Partida ${gameNumber(state)} de ${state.series.bestOf}`

export const minutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

export const thousands = (value: number) => (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value))
