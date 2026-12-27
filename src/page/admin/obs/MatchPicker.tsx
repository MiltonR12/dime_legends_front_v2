import { useEffect, useMemo, useState } from "react"
import { ArrowLeftRight, ChevronDown } from "lucide-react"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { Team } from "@/app/api/team/team.types"
import { SIDES, type DeskEvent, type DeskState } from "@/broadcast/types"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { TeamPicker } from "./DeskPanels"
import { DeskSelect } from "./DeskSelect"
import RoomButton from "./RoomDialog"

const dayKey = (value: string | Date) => {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

const dayLabel = (key: string) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("es", { weekday: "short", day: "numeric", month: "short" })

const paired = (battle: TBattle) => {
  if (battle.status === "cancelled" || battle.status === "canceled") return null
  if (!battle.teamOne?._id || !battle.teamOne.name) return null
  if (!battle.teamTwo?._id || !battle.teamTwo.name) return null
  return { one: battle.teamOne, two: battle.teamTwo }
}

export const battleLabel = (battle: TBattle) => {
  const teams = paired(battle)
  if (!teams) return ""
  const hour = new Date(battle.date).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })
  return `${teams.one.name} vs ${teams.two.name}, ronda ${battle.round}${battle.group ? ` ${battle.group}` : ""}, ${hour}`
}

/** Cruces con los dos equipos definidos, por fecha. */
export const usePlayable = (battles: TBattle[]) =>
  useMemo(() => battles.filter(paired).sort((a, b) => +new Date(a.date) - +new Date(b.date)), [battles])

type Props = { id: string; desk: DeskState; battles: TBattle[]; teams: Team[]; send: (event: DeskEvent) => Promise<boolean> }

/** Qué cruce está en la mesa. */
function MatchPicker({ id, desk, battles, teams, send }: Props) {
  const playable = usePlayable(battles)
  const days = useMemo(() => [...new Set(playable.map((battle) => dayKey(battle.date)).filter(Boolean))].sort(), [playable])
  const [day, setDay] = useState("")
  const [custom, setCustom] = useState(false)
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState<TBattle | null>(null)
  const { blue, red } = desk.teams

  useEffect(() => {
    if (day || days.length === 0) return
    const today = dayKey(new Date())
    setDay(days.find((item) => item >= today) ?? "all")
  }, [day, days])

  const current = desk.series.battleId ?? ""
  // El cruce de la mesa se ve siempre, aunque sea de otro día.
  const shown = playable.filter((battle) => !day || day === "all" || dayKey(battle.date) === day || battle._id === current)

  // Con algo sin guardar, cambiar de cruce lo borraría.
  const dirty = !desk.result.gameId && SIDES.some((side) => desk.teams[side].players.some((player) => player.heroSlug))
  const load = (battle: TBattle) => {
    const pair = paired(battle)
    if (pair) void send({ type: "match", blue: pair.one._id, red: pair.two._id, battleId: battle._id })
  }

  return (
    <section aria-label="Cruce en la mesa" className="space-y-3">
      {/* En el celular se pliega: lo que más se toca es el control. */}
      <Button type="button" variant="outline" className="w-full justify-between md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="truncate">{blue.name && red.name ? `${blue.name} vs ${red.name}` : "Elegir cruce"}</span>
        <ChevronDown className={cn("transition-transform duration-150", open && "rotate-180")} />
      </Button>
      <div className={cn("flex flex-wrap items-end gap-3", !open && "max-md:hidden")}>
        <DeskSelect
          label="Día"
          className="w-36"
          value={day || "all"}
          onChange={setDay}
          options={[{ value: "all", label: "Todos" }, ...days.map((item) => ({ value: item, label: dayLabel(item) }))]}
        />
        <DeskSelect
          label="Cruce"
          className="min-w-[min(100%,15rem)] flex-1"
          value={current}
          placeholder={playable.length ? "Elegir cruce" : "No hay cruces armados"}
          onChange={(next) => {
            const battle = playable.find((item) => item._id === next)
            if (!battle || next === current) return
            if (dirty) setAsking(battle)
            else load(battle)
          }}
          options={shown.map((battle) => ({ value: battle._id, label: battleLabel(battle) }))}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!blue.teamId || !red.teamId}
          onClick={() => blue.teamId && red.teamId && send({ type: "match", blue: red.teamId, red: blue.teamId })}
        >
          <ArrowLeftRight /> Cambiar lados
        </Button>
        <RoomButton id={id} desk={desk} />
        <Button type="button" variant="ghost" aria-expanded={custom} onClick={() => setCustom((open) => !open)}>
          Elegir equipos a mano
        </Button>
      </div>
      {custom && (
        <div className={cn("flex flex-wrap gap-4", !open && "max-md:hidden")}>
          {SIDES.map((side) => (
            <div key={side} className="space-y-1.5">
              <p className="text-[13px] leading-5 text-admin-muted">{side === "blue" ? "Lado azul" : "Lado rojo"}</p>
              <TeamPicker teams={teams} teamId={desk.teams[side].teamId} onPick={(teamId) => send({ type: "side", side, teamId })} />
            </div>
          ))}
        </div>
      )}
      <ModalDelete
        isOpen={asking !== null}
        onClose={() => setAsking(null)}
        onSuccess={() => {
          if (asking) load(asking)
          setAsking(null)
        }}
        title="¿Cambiar de cruce?"
        description="La partida que está en la mesa no se guardó: se pierden su draft y su resultado."
        confirmLabel="Cambiar de cruce"
      />
    </section>
  )
}

export default MatchPicker
