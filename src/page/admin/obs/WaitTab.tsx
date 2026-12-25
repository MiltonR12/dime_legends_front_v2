import { useState } from "react"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { DeskEvent, DeskState } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { DeskCredits, TextBox } from "./DeskPanels"
import { DeskSelect } from "./DeskSelect"
import { battleLabel, usePlayable } from "./MatchPicker"

const NONE = "none"
const MINUTES = [2, 5, 10, 15, 30]

type Props = { desk: DeskState; battles: TBattle[]; send: (event: DeskEvent) => Promise<boolean> }

/** Pantalla de espera, fase, patrocinadores y narradores. */
function WaitTab({ desk, battles, send }: Props) {
  const playable = usePlayable(battles).filter((battle) => !battle.winner)
  const { wait } = desk
  const [custom, setCustom] = useState("")
  const put = (patch: Partial<DeskState["wait"]>) => send({ type: "wait", ...wait, ...patch })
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
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                const minutes = Number(custom)
                if (minutes > 0 && minutes <= 600) void countdown(minutes)
                setCustom("")
              }}
            >
              <input
                type="number"
                min={1}
                max={600}
                value={custom}
                aria-label="Otros minutos"
                placeholder="Otro"
                onChange={(event) => setCustom(event.target.value)}
                className="h-11 w-20 rounded-md border border-admin-border-strong bg-admin-input px-3 text-sm text-admin-text placeholder:text-admin-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent md:h-9"
              />
              {custom && <Button type="submit" variant="outline" className="h-11 md:h-9">Iniciar</Button>}
            </form>
            {running && <Button type="button" variant="ghost" className="h-11 md:h-9" onClick={() => put({ until: null })}>Quitar cuenta</Button>}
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
