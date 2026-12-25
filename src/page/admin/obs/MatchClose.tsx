import { Star, Trophy } from "lucide-react"
import { clockMs, formatClock, LANE_LABEL, SIDES, type DeskEvent, type DeskState, type HeroCard, type KdaStat } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { DurationField, NumberCell } from "./NumberField"

const STATS: { key: KdaStat; short: string; name: string }[] = [
  { key: "kills", short: "K", name: "Kills" },
  { key: "deaths", short: "D", name: "Muertes" },
  { key: "assists", short: "A", name: "Asistencias" },
]

const ROW = "grid grid-cols-[2.5rem_minmax(0,1fr)_repeat(3,3rem)_2.75rem] items-center gap-x-2"

type Props = { desk: DeskState; heroes: Map<string, HeroCard>; send: (event: DeskEvent) => Promise<boolean> }

/** Resultado escrito a mano: ganador, duración, K/D/A y MVP. */
function MatchClose({ desk, heroes, send }: Props) {
  const { result, teams } = desk
  const played = Math.floor(clockMs(desk.clock) / 1000)
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-[13px] leading-5 text-admin-muted">¿Quién ganó?</p>
        <div className="grid grid-cols-2 gap-2">
          {SIDES.map((side) => {
            const won = result.winner === side
            return (
              <button
                key={side}
                type="button"
                aria-pressed={won}
                // Tocar al que ya está marcado lo quita.
                onClick={() => send({ type: "result", winner: won ? null : side })}
                className={cn(
                  "flex min-h-12 min-w-0 items-center gap-3 rounded-md border px-3 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent",
                  won ? "border-admin-accent bg-admin-accent/10 text-admin-text" : "border-admin-border-strong text-admin-muted hover:bg-admin-row hover:text-admin-text",
                )}
              >
                {teams[side].logoUrl && <img src={teams[side].logoUrl} alt="" className="h-7 w-7 shrink-0 rounded object-cover" />}
                <span className="min-w-0 flex-1 truncate">{teams[side].name || (side === "blue" ? "Azul" : "Rojo")}</span>
                {won && <Trophy aria-hidden className="h-4 w-4 shrink-0 text-admin-warning" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-[13px] leading-5 text-admin-muted">Duración</p>
        <div className="flex flex-wrap items-center gap-2">
          <DurationField seconds={result.durationSec} onCommit={(durationSec) => send({ type: "result", durationSec })} />
          {played > 0 && played !== result.durationSec && (
            <Button type="button" variant="ghost" onClick={() => send({ type: "result", durationSec: played })}>
              Usar el reloj, {formatClock(played * 1000)}
            </Button>
          )}
        </div>
      </div>

      {/* Según el ancho del panel, no el de la ventana. */}
      <div data-celdas className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-6">
        {SIDES.map((side) => (
          <div key={side} className="min-w-0">
            <div className={cn(ROW, "border-b border-admin-border pb-2 text-[13px] text-admin-muted")}>
              <h3 className="col-span-2 truncate text-sm font-semibold text-admin-text">{teams[side].name || (side === "blue" ? "Azul" : "Rojo")}</h3>
              {STATS.map((stat) => <abbr key={stat.key} title={stat.name} className="text-center no-underline">{stat.short}</abbr>)}
              <span className="text-center">MVP</span>
            </div>
            {teams[side].players.map((player) => {
              const row = result.kda.find((item) => item.playerId === player.id)
              const hero = player.heroSlug ? heroes.get(player.heroSlug) : undefined
              const name = player.nick || LANE_LABEL[player.lane]
              const mvp = result.mvp === player.id
              return (
                <div key={player.id} className={cn(ROW, "border-b border-admin-border py-2")}>
                  <span className="h-10 w-10 overflow-hidden rounded bg-admin-row">
                    {hero && <img src={hero.iconUrl} alt="" className="h-full w-full object-cover" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm text-admin-text">{name}</span>
                    <span className="block truncate text-[12px] leading-4 text-admin-muted">{hero?.name ?? LANE_LABEL[player.lane]}</span>
                  </span>
                  {STATS.map((stat) => (
                    <NumberCell
                      key={stat.key}
                      label={`${stat.name} de ${name}`}
                      max={99}
                      value={row?.[stat.key] ?? 0}
                      onCommit={(value) => send({ type: "stat", playerId: player.id, stat: stat.key, value })}
                    />
                  ))}
                  <button
                    type="button"
                    aria-label={`MVP: ${name}`}
                    aria-pressed={mvp}
                    onClick={() => send({ type: "mvp", playerId: mvp ? null : player.id })}
                    className="grid h-11 w-11 place-items-center rounded-md text-admin-muted transition-colors duration-150 hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent aria-pressed:text-admin-warning"
                  >
                    <Star className={cn("h-5 w-5", mvp && "fill-current")} />
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <p className="text-[13px] leading-5 text-admin-muted">Enter pasa al número siguiente.</p>
    </div>
  )
}

export default MatchClose
