import { useEffect, useState } from "react"
import { Minus, Pause, Play, Plus, RotateCcw } from "lucide-react"
import { clockMs, formatClock, SIDES, type BestOf, type DeskClock, type DeskEvent, type DeskState, type Side } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { DeskSelect } from "./DeskSelect"

type Send = (event: DeskEvent) => Promise<boolean>

export const SIDE_FILL: Record<Side, string> = {
  blue: "bg-[#1d57b8] hover:bg-[#2566d0]",
  red: "bg-[#a92f38] hover:bg-[#c03a44]",
}

const BEST_OF: BestOf[] = [1, 3, 5, 7]

function Clock({ clock, send }: { clock: DeskClock; send: Send }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!clock.running) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [clock.running, clock.startedAt])
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="min-w-20 text-2xl font-semibold tabular-nums text-admin-text">{formatClock(clockMs(clock, now))}</span>
      <Button type="button" variant="outline" className="h-11" onClick={() => send({ type: "clock", action: clock.running ? "pause" : "start" })}>
        {clock.running ? <Pause /> : <Play />}
        {clock.running ? "Pausar" : "Iniciar"}
      </Button>
      <Button type="button" variant="ghost" className="h-11" onClick={() => send({ type: "clock", action: "reset" })}>
        <RotateCcw /> Reiniciar
      </Button>
    </div>
  )
}

/** Suma y resta de un número, con botones para el dedo. */
function Counter({ side, name, value, what, onStep }: { side: Side; name: string; value: number; what: string; onStep: (step: 1 | -1) => void }) {
  return (
    <div className="min-w-0 flex-1 space-y-2">
      <p className="truncate text-sm font-medium text-admin-text">{name || (side === "blue" ? "Azul" : "Rojo")}</p>
      <div className="flex items-stretch gap-2">
        <Button type="button" variant="outline" className="h-16 w-12 px-0 md:h-16" disabled={value === 0} aria-label={`Restar ${what} a ${name}`} onClick={() => onStep(-1)}>
          <Minus />
        </Button>
        <button
          type="button"
          aria-label={`Sumar ${what} a ${name}, va ${value}`}
          onClick={() => onStep(1)}
          className={cn(
            "flex h-16 min-w-0 flex-1 items-center justify-center gap-2 rounded-md text-3xl font-bold tabular-nums text-white transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-text",
            SIDE_FILL[side],
          )}
        >
          {value} <Plus className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  )
}

/** Lo que se toca durante la partida. */
function ControlTab({ desk, send }: { desk: DeskState; send: Send }) {
  const { series, game, teams } = desk
  return (
    <div className="space-y-7">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Kills</h2>
        <div className="flex gap-4">
          {SIDES.map((side) => (
            <Counter key={side} side={side} name={teams[side].name} value={game.kills[side]} what="una kill" onStep={(step) => send({ type: "kill", side, step })} />
          ))}
        </div>
        <p className="text-[13px] leading-5 text-admin-muted">En cero no salen en el marcador: el juego ya muestra las suyas.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Reloj</h2>
        <Clock clock={desk.clock} send={send} />
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-sm font-semibold text-admin-text">Partidas ganadas</h2>
          <DeskSelect
            className="w-40"
            label="Formato"
            value={String(series.bestOf)}
            onChange={(next) => send({ type: "series", bestOf: BEST_OF.find((value) => String(value) === next) ?? 3, ...series.score })}
            options={BEST_OF.map((value) => ({ value: String(value), label: value === 1 ? "Partida única" : `Mejor de ${value}` }))}
          />
        </div>
        <div className="flex gap-4">
          {SIDES.map((side) => (
            <Counter key={side} side={side} name={teams[side].name} value={series.score[side]} what="una partida" onStep={(step) => send({ type: "score", side, step })} />
          ))}
        </div>
        <p className="text-[13px] leading-5 text-admin-muted">Se suma sola al guardar la partida en Cierre.</p>
      </section>
    </div>
  )
}

export default ControlTab
