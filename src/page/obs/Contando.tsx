import type { CSSProperties } from "react"
import { SIDES, type HeroCard, type Side } from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { IconoHeroe, Panel, Texto } from "./Lienzo"
import { BloqueEquipo, Cabecera, gameLabel, Pie, type ScreenProps } from "./partes"

/** Altura de cada barra del centro, de 0 a 1. */
const BARS = [0.45, 0.8, 0.6, 1, 0.7, 0.9, 0.5]

/** Aro que gira con las estadísticas a medio contar. */
function Aro() {
  return (
    <div aria-hidden className="ov-entra relative h-[290px] w-[290px] shrink-0" style={{ "--n": 1 } as CSSProperties}>
      <svg viewBox="0 0 360 360" fill="none" className="absolute inset-0 h-full w-full">
        <circle cx="180" cy="180" r="168" fill="var(--su-a)" stroke="var(--li)" strokeWidth="8" />
        <g className="ov-aro">
          <circle cx="180" cy="180" r="168" stroke="var(--ac)" strokeWidth="12" strokeLinecap="round" strokeDasharray="250 806" />
        </g>
        <g className="ov-aro ov-aro-lento">
          <circle cx="180" cy="180" r="140" stroke="var(--ac)" strokeWidth="6" strokeLinecap="round" strokeDasharray="4 18" opacity="0.7" />
        </g>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center gap-3">
        {BARS.map((height, index) => (
          <span
            key={index}
            className="ov-barra w-[15px]"
            style={{
              height: height * 122,
              background: index < 3 ? "var(--az)" : index > 3 ? "var(--ro)" : "var(--ac)",
              "--n": index,
            } as CSSProperties}
          />
        ))}
      </div>
    </div>
  )
}

/** Los personajes que se jugaron. Una luz pasa de uno a otro. */
function Jugados({ side, picks, offset }: { side: Side; picks: (HeroCard | undefined)[]; offset: number }) {
  return (
    <div className={cn("flex gap-4", side === "red" && "flex-row-reverse")}>
      {picks.map((hero, index) => (
        <span key={index} className="ov-turno" style={{ "--n": offset + index, borderBottom: `6px solid ${side === "blue" ? "var(--az)" : "var(--ro)"}` } as CSSProperties}>
          <IconoHeroe hero={hero} size={104} />
        </span>
      ))}
    </div>
  )
}

/** Resultado y MVP mientras el juego todavía no entrega las estadísticas de la partida. */
export function Contando({ state, heroes, mvp }: ScreenProps & { mvp: boolean }) {
  const picks = (side: Side) => state.teams[side].players.map(({ heroSlug }) => (heroSlug ? heroes.get(heroSlug) : undefined))
  const drafted = SIDES.some((side) => picks(side).some(Boolean))
  return (
    <div className="flex h-full flex-col px-16 pb-10 pt-9">
      <Cabecera state={state} className="mx-auto w-[900px]" />
      <div className="flex min-h-0 flex-1 items-center gap-12 py-6">
        <BloqueEquipo state={state} side="blue" logo={210} size={60} height={190} className="h-[500px] w-[380px]" />
        <div className="flex min-w-0 flex-1 flex-col items-center gap-6">
          <Aro />
          <Panel small turn={2} className="ov-medio w-full px-10 py-5">
            <Texto size={68} align="center">{mvp ? "Buscando al MVP" : "Contando la partida"}</Texto>
            <Texto size={32} align="center" className="ov-suave mt-1">Las estadísticas salen en un momento</Texto>
            <Texto size={28} align="center" className="ov-acento mt-1">{gameLabel(state)}</Texto>
          </Panel>
        </div>
        <BloqueEquipo state={state} side="red" logo={210} size={60} height={190} className="h-[500px] w-[380px]" />
      </div>
      {drafted && (
        <div className="mb-7 flex justify-center gap-14">
          <Jugados side="blue" picks={picks("blue")} offset={0} />
          <Jugados side="red" picks={picks("red").reverse()} offset={5} />
        </div>
      )}
      <Pie state={state} />
    </div>
  )
}
