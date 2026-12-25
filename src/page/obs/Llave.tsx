import type { ScreenBattle, ScreenTeam } from "@/broadcast/types"
import { Texto } from "./Lienzo"
import { useNow } from "./partes"

type Group = "A" | "B"
type Column = { round: number; label: string; battles: ScreenBattle[] }

const FINALS = ["Final", "Semifinal", "Cuartos", "Octavos"]

/** Rondas de un lado de la llave. Las primeras se omiten si no entran. */
const columnsOf = (battles: ScreenBattle[], limit: number, double: boolean): Column[] => {
  const rounds = [...new Set(battles.map((battle) => battle.round))].sort((a, b) => a - b)
  const all = rounds.map((round) => battles.filter((battle) => battle.round === round))
  const last = all.length - 1
  return all
    .map((list, index) => {
      const fromEnd = last - index
      // "Semifinal" y "Cuartos" solo si la llave se achica a la mitad en cada ronda.
      const named = !double && list.length === 2 ** fromEnd && fromEnd < FINALS.length
      const grand = double && battles[0]?.group !== "B" && index === last && list.length === 1
      return { round: rounds[index], battles: list, label: named ? FINALS[fromEnd] : grand ? "Gran final" : `Ronda ${rounds[index]}` }
    })
    .filter((column) => column.battles.length <= limit)
}

type Box = { width: number; height: number }

function Fila({ team, score, won, lost, tall }: { team: ScreenTeam | null; score: number | null; won: boolean; lost: boolean; tall: number }) {
  return (
    <div
      className="flex items-center gap-3 px-3"
      style={{ height: tall, background: won ? "var(--ac)" : "var(--su2)", color: won ? "var(--on-ac)" : "var(--tx)", opacity: lost ? 0.5 : 1 }}
    >
      {team?.image && <img src={team.image} alt="" className="shrink-0 object-cover" style={{ width: tall - 10, height: tall - 10 }} />}
      <Texto size={tall * 0.62} className="flex-1">{team?.name ?? "Por definir"}</Texto>
      {score !== null && <span className="ov-t ov-num" style={{ "--s": tall * 0.66 } as React.CSSProperties}>{score}</span>}
    </div>
  )
}

function Cruce({ battle, current, width, tall }: { battle: ScreenBattle; current: boolean; width: number; tall: number }) {
  const played = battle.score.one + battle.score.two > 0
  const side = (team: ScreenTeam | null, score: number) => ({
    team,
    tall,
    score: played ? score : null,
    won: Boolean(team && battle.winner === team.id),
    lost: Boolean(battle.winner && team && battle.winner !== team.id),
  })
  return (
    <div className="flex flex-col gap-[3px]" style={{ width, outline: current ? "5px solid var(--ac-tx)" : undefined, outlineOffset: 4 }}>
      <Fila {...side(battle.one, battle.score.one)} />
      <Fila {...side(battle.two, battle.score.two)} />
    </div>
  )
}

function Seccion({ title, columns, box, current }: { title: string; columns: Column[]; box: Box; current: string | null }) {
  const head = title ? 88 : 48
  const area = box.height - head
  const step = box.width / columns.length
  const width = Math.min(400, step * 0.86)
  const most = Math.max(...columns.map((column) => column.battles.length))
  const tall = Math.min(56, Math.floor((area / most - 24) / 2))
  const at = new Map(
    columns.flatMap((column, c) =>
      column.battles.map((battle, j) => [battle.id, { x: c * step, y: head + ((j + 0.5) * area) / column.battles.length }] as const),
    ),
  )
  return (
    <div className="relative" style={{ width: box.width, height: box.height }}>
      {title && <Texto size={34} className="ov-acento h-[44px]">{title}</Texto>}
      <svg className="absolute inset-0" width={box.width} height={box.height} aria-hidden>
        {columns.flatMap((column) =>
          column.battles.map((battle) => {
            const from = at.get(battle.id)
            const to = battle.next ? at.get(battle.next) : undefined
            if (!from || !to || to.x <= from.x) return null
            const start = from.x + width
            const middle = to.x - (step - width) / 2
            return <path key={battle.id} d={`M${start} ${from.y}H${middle}V${to.y}H${to.x}`} fill="none" stroke="var(--li)" strokeWidth={5} />
          }),
        )}
      </svg>
      {columns.map((column, c) => (
        <div key={column.round}>
          <div className="absolute" style={{ left: c * step, top: head - 40, width }}>
            <Texto size={26} className="ov-suave" align="center">{column.label}</Texto>
          </div>
          {column.battles.map((battle) => (
            <div key={battle.id} className="absolute" style={{ left: c * step, top: (at.get(battle.id)?.y ?? 0) - tall - 1 }}>
              <Cruce battle={battle} current={battle.id === current} width={width} tall={tall} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Ronda con demasiados cruces para dibujarla como llave: va en cuadrícula y rota. */
function Ronda({ battles, box, current }: { battles: ScreenBattle[]; box: Box; current: string | null }) {
  const cols = box.width > 1000 ? 4 : 2
  const perPage = cols * 4
  const pages = Math.ceil(battles.length / perPage)
  const now = useNow(pages > 1, 1000)
  const page = Math.floor(now / 10000) % pages
  const width = (box.width - (cols - 1) * 28) / cols
  return (
    <div style={{ width: box.width, height: box.height }}>
      <Texto size={36} className="ov-acento h-[60px]">Ronda {battles[0].round}{pages > 1 ? `, ${page + 1} de ${pages}` : ""}</Texto>
      <div key={page} className="grid gap-7" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {battles.slice(page * perPage, (page + 1) * perPage).map((battle) => (
          <Cruce key={battle.id} battle={battle} current={battle.id === current} width={width} tall={54} />
        ))}
      </div>
    </div>
  )
}

type Props = Box & { battles: ScreenBattle[]; current: string | null; /** Espacio chico: solo la llave principal. */ compact?: boolean }

export function Llave({ battles, width, height, current, compact = false }: Props) {
  const of = (group: Group) => battles.filter((battle) => (battle.group ?? "A") === group)
  const losers = of("B")
  const double = losers.length > 0
  const both = double && !compact
  const limit = both ? 4 : 8
  const pending = battles.filter((battle) => !battle.winner && (battle.group ?? "A") === "A")
  const now = pending.length ? Math.min(...pending.map((battle) => battle.round)) : 0
  const round = of("A").filter((battle) => battle.round === now)
  if (round.length > limit) return <Ronda battles={round} box={{ width, height }} current={current} />

  const all = columnsOf(of("A"), limit, double)
  // En el espacio chico entran tres rondas: desde la que se está jugando.
  const start = compact ? Math.max(0, Math.min(all.findIndex((column) => column.round >= now), all.length - 3)) : 0
  const main = compact ? all.slice(start, start + 3) : all
  const second = both ? columnsOf(losers, limit, true) : []
  if (!main.length) return null
  // El alto se reparte según los cruces de cada llave.
  const rows = (columns: Column[]) => Math.max(...columns.map((column) => column.battles.length)) + 1
  const upper = second.length ? Math.round((height * rows(main)) / (rows(main) + rows(second))) : height
  return (
    <>
      <Seccion title={double ? "Llave principal" : ""} columns={main} box={{ width, height: second.length ? upper - 16 : upper }} current={current} />
      {second.length > 0 && <Seccion title="Segunda oportunidad" columns={second} box={{ width, height: height - upper }} current={current} />}
    </>
  )
}
