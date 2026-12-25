import { useState } from "react"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { DeskEvent, DeskState } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { DeskCredits, TextBox } from "./DeskPanels"
import { Stepper } from "./NumberField"
import { DeskSelect } from "./DeskSelect"
import { battleLabel, usePlayable } from "./MatchPicker"

const NONE = "none"
const MINUTES = [2, 5, 10, 15, 30]

type Props = { desk: DeskState; battles: TBattle[]; send: (event: DeskEvent) => Promise<boolean> }

/** Pantalla de espera, fase, patrocinadores y narradores. */
function WaitTab({ desk, battles, send }: Props) {
  const playable = usePlayable(battles).filter((battle) => !battle.winner)
  const { wait } = desk
  const [custom, setCustom] = useState(20)
  const put = (patch: Partial<DeskState["wait"]>) => send({ type: "wait", ...patch })
  const countdown = (minutes: number) => put({ until: new Date(Date.now() + minutes * 60_000).toISOString() })
  const running = wait.until !== null && Date.parse(wait.until) > Date.now()

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-admin-text">Pantalla de espera</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-[13px] leading-5 text-admin-muted">
            <span>Mensaje</span>
            <TextBox value={wait.title} label="Mensaje" max={40} onCommit={(title) => put({ title })} />
          </label>
          <DeskSelect
            label="A continuación"
            value={wait.battleId ?? NONE}
            onChange={(next) => put({ battleId: next === NONE ? null : next })}
            options={[{ value: NONE, label: "No mostrar" }, ...playable.map((battle) => ({ value: battle._id, label: battleLabel(battle) }))]}
          />
        </div>
        <div className="space-y-1.5">
          <p className="text-[13px] leading-5 text-admin-muted">Cuenta regresiva desde ahora</p>
          <div className="flex flex-wrap gap-2">
            {MINUTES.map((minutes) => (
              <Button key={minutes} type="button" variant="outline" className="h-11 md:h-9" onClick={() => countdown(minutes)}>{minutes} min</Button>
            ))}
            {running && <Button type="button" variant="ghost" className="h-11 md:h-9" onClick={() => put({ until: null })}>Quitar cuenta</Button>}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Stepper label="Otros minutos" what="un minuto" min={1} max={600} value={custom} className="w-40" onCommit={(minutes) => setCustom(minutes)} />
            <Button type="button" variant="outline" className="h-11 md:h-10" onClick={() => countdown(custom)}>Iniciar {custom} min</Button>
          </div>
        </div>
        <label className="block max-w-sm space-y-1.5 text-[13px] leading-5 text-admin-muted">
          <span>Fase, en todas las pantallas</span>
          <TextBox value={desk.tournament.stage} label="Fase" max={40} onCommit={(stage) => send({ type: "stage", stage })} />
        </label>
      </section>
      <DeskCredits desk={desk} send={send} />
    </div>
  )
}

export default WaitTab
