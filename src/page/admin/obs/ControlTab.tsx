import { useEffect, useState } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"
import { clockMs, formatClock, SIDES, winsNeeded, type BestOf, type DeskClock, type DeskEvent, type DeskState, type Side } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { Segmented, Stepper } from "./NumberField"

type Send = (event: DeskEvent) => Promise<boolean>

const SIDE_FILL: Record<Side, string> = {
  blue: "bg-[#1d57b8] hover:bg-[#2566d0]",
  red: "bg-[#a92f38] hover:bg-[#c03a44]",
}

const BEST_OF: { value: BestOf; label: string }[] = [
  { value: 1, label: "Única" },
  { value: 3, label: "Mejor de 3" },
  { value: 5, label: "Mejor de 5" },
  { value: 7, label: "Mejor de 7" },
]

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

/** Un número por equipo: se suma, se resta o se escribe. */
type CounterProps = { side: Side; name: string; value: number; max: number; what: string; onStep: (step: 1 | -1) => void; onSet: (value: number) => Promise<boolean> }

function Counter({ side, name, value, max, what, onStep, onSet }: CounterProps) {
  const team = name || (side === "blue" ? "Azul" : "Rojo")
  return (
    <div className="min-w-0 space-y-2">
      <p className="flex items-center gap-2 text-sm font-medium text-admin-text">
        <span aria-hidden className={`h-3 w-3 shrink-0 rounded-sm ${side === "blue" ? "bg-[#2566d0]" : "bg-[#c03a44]"}`} />
        <span className="truncate">{team}</span>
      </p>
      <Stepper
        size="lg"
        label={`${what === "una kill" ? "Kills" : "Partidas ganadas"} de ${team}`}
        what={`${what} a ${team}`}
        value={value}
        max={max}
        onStep={onStep}
        onCommit={onSet}
        plusClass={`w-20 text-white ${SIDE_FILL[side]}`}
      />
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
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
          {SIDES.map((side) => (
            <Counter
              key={side}
              side={side}
              name={teams[side].name}
              value={game.kills[side]}
              max={200}
              what="una kill"
              onStep={(step) => send({ type: "kill", side, step })}
              onSet={(value) => send({ type: "kills", [side]: value })}
            />
          ))}
        </div>
        <p className="text-[13px] leading-5 text-admin-muted">En cero no salen en el marcador: el juego ya muestra las suyas.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Reloj</h2>
        <Clock clock={desk.clock} send={send} />
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-admin-text">Partidas ganadas</h2>
          <Segmented label="Formato" value={series.bestOf} options={BEST_OF} onChange={(bestOf) => send({ type: "series", bestOf })} />
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
          {SIDES.map((side) => (
            <Counter
              key={side}
              side={side}
              name={teams[side].name}
              value={series.score[side]}
              max={winsNeeded(series.bestOf)}
              what="una partida"
              onStep={(step) => send({ type: "score", side, step })}
              onSet={(value) => send({ type: "series", bestOf: series.bestOf, [side]: value })}
            />
          ))}
        </div>
        <p className="text-[13px] leading-5 text-admin-muted">Se suma sola al guardar la partida en Cierre.</p>
      </section>
    </div>
  )
}

export default ControlTab
