import type { ComponentType, CSSProperties } from "react"
import type { Layout } from "@/broadcast/looks"
import {
  LANE_LABEL,
  resultRows,
  seriesWinner,
  SIDES,
  clockMs,
  formatClock,
  winsNeeded,
  type DeskRow,
  type DeskState,
  type HeroCard,
  type ScreenTeam,
  type Side,
} from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { Escudo, IconoHeroe, Panel, Placa, Texto, useLayout } from "./Lienzo"
import { Bans, Destello, DraftCristales, DraftMedallones, DraftProtagonista, DraftVentanales } from "./Drafts"
import { sideColor, Silueta } from "./formas"
import { Llave } from "./Llave"
import {
  BloqueEquipo,
  Cabecera,
  Esquina,
  gameLabel,
  gameNumber,
  Ganadas,
  minutes,
  Narradores,
  Patrocinador,
  Patrocinadores,
  FranjaPatrocinio,
  Pie,
  PlacaEquipo,
  thousands,
  useNow,
  type ScreenProps,
} from "./partes"

const heroOf = (heroes: Map<string, HeroCard>, slug: string | null) => (slug ? heroes.get(slug) : undefined)

const scoreText = ({ series }: DeskState) => `${series.score.blue} - ${series.score.red}`

const hourOf = (date: string) => new Date(date).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })

function ProximoCruce({ team, tone, turn }: { team: ScreenTeam | null; tone: Side; turn: number }) {
  return (
    <Placa tone={tone} turn={turn} className={cn("h-[116px] min-w-0 flex-1 gap-5 px-9", tone === "red" && "flex-row-reverse")}>
      <Escudo team={{ name: team?.name ?? "", logoUrl: team?.image ?? "" }} size={88} />
      <Texto size={42} lines={2} height={96} align={tone === "red" ? "right" : "left"} className="flex-1">{team?.name ?? "Por definir"}</Texto>
    </Placa>
  )
}

export function Espera({ state, battles }: ScreenProps) {
  const { title, until, battleId } = state.wait
  const end = until ? Date.parse(until) : NaN
  const now = useNow(!Number.isNaN(end))
  const left = Number.isNaN(end) ? null : Math.max(0, end - now)
  const next = battles.find((battle) => battle.id === battleId)
  const bracket = battles.length > 1
  const { star } = useLayout()
  return (
    <div className="flex h-full flex-col px-16 pb-12 pt-10">
      <Cabecera state={state} className="mx-auto w-[900px]" />
      <div className={cn("flex min-h-0 flex-1 items-center gap-14 py-8", star === "der" && "flex-row-reverse")}>
        <div className="min-w-0 flex-1 text-center">
          <Texto size={92} align="center">{title}</Texto>
          {left !== null && (
            <div className="ov-t ov-num ov-acento ov-entra" style={{ "--s": 250, "--n": 1 } as CSSProperties}>
              {formatClock(left + (left > 0 ? 999 : 0))}
            </div>
          )}
          {next && (
            <div className="mt-6">
              <Texto size={34} align="center" className="ov-suave mb-4">A continuación, {hourOf(next.date)}</Texto>
              <div className="flex items-center gap-5">
                <ProximoCruce team={next.one} tone="blue" turn={2} />
                <span className="ov-t ov-acento" style={{ "--s": 54 } as CSSProperties}>VS</span>
                <ProximoCruce team={next.two} tone="red" turn={2} />
              </div>
            </div>
          )}
        </div>
        {bracket && (
          <Panel turn={3} className="h-[660px] w-[840px] shrink-0 p-8">
            <Llave battles={battles} width={776} height={596} current={battleId} compact />
          </Panel>
        )}
      </div>
      <Pie state={state} />
    </div>
  )
}

/** Un equipo con sus jugadores debajo. */
function Columna({ state, side }: { state: DeskState; side: Side }) {
  const red = side === "red"
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      <PlacaEquipo state={state} side={side} size={72} className="h-[168px]" />
      <Panel turn={2} from={red ? "der" : "izq"} className="ov-lista ov-plantel flex min-h-0 flex-1 flex-col px-12 py-5">
        {state.teams[side].players.map((player, index) => (
          <div
            key={player.id}
            className={cn("flex min-h-0 flex-1 items-center gap-6", red && "flex-row-reverse")}
            style={{ borderTop: index ? "3px solid var(--li)" : undefined }}
          >
            <Texto size={28} align={red ? "right" : "left"} className="ov-acento w-[130px] shrink-0">{LANE_LABEL[player.lane]}</Texto>
            <Texto size={54} align={red ? "right" : "left"} className="flex-1">{player.nick || "Por definir"}</Texto>
          </div>
        ))}
      </Panel>
    </div>
  )
}

function Formato({ state, className }: { state: DeskState; className?: string }) {
  return (
    <Placa small tone="accent" turn={8} className={cn("h-[84px] justify-center px-10", className)}>
      <Texto size={36} align="center">{state.series.bestOf === 1 ? "Partida única" : `Mejor de ${state.series.bestOf}`}</Texto>
    </Placa>
  )
}

/** Escudo grande por fuera y los cinco jugadores hacia el centro. */
function Escuadron({ state, side }: { state: DeskState; side: Side }) {
  const red = side === "red"
  return (
    <div className={cn("flex min-w-0 flex-1 items-stretch gap-6", red && "flex-row-reverse")}>
      <BloqueEquipo state={state} side={side} logo={248} size={66} height={250} className="w-[390px]" />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {state.teams[side].players.map((player, index) => (
          <Panel small key={player.id} turn={index + 2} from={red ? "der" : "izq"} className="ov-lista ov-ficha flex min-h-0 flex-1 flex-col justify-center px-10">
            <Texto size={26} align={red ? "right" : "left"} className="ov-acento">{LANE_LABEL[player.lane]}</Texto>
            <Texto size={52} align={red ? "right" : "left"}>{player.nick || "Por definir"}</Texto>
          </Panel>
        ))}
      </div>
    </div>
  )
}

export function Presentacion({ state }: ScreenProps) {
  const { blue, red } = state.teams
  const { roster } = useLayout()
  if (roster === "escudos") {
    return (
      <div className="flex h-full flex-col px-16 pb-10 pt-9">
        <Cabecera state={state} className="mx-auto w-[900px]" />
        <div className="mt-8 flex min-h-0 flex-1 items-stretch gap-6">
          <Escuadron state={state} side="blue" />
          <div className="flex w-[210px] shrink-0 flex-col items-center justify-center gap-8">
            <span className="ov-t ov-acento ov-entra" style={{ "--s": 150, "--n": 2 } as CSSProperties}>VS</span>
            <Formato state={state} className="w-full px-5" />
          </div>
          <Escuadron state={state} side="red" />
        </div>
        <Pie state={state} className="mt-8" />
      </div>
    )
  }
  if (roster === "columnas") {
    return (
      <div className="flex h-full flex-col px-28 pb-12 pt-10">
        <Cabecera state={state} className="mx-auto w-[900px]" />
        <div className="mt-10 flex min-h-0 flex-1 items-stretch gap-8">
          <Columna state={state} side="blue" />
          <div className="ov-centro flex w-[250px] shrink-0 flex-col items-center justify-center gap-10">
            <span className="ov-t ov-acento ov-entra" style={{ "--s": 170, "--n": 2 } as CSSProperties}>VS</span>
            <Formato state={state} className="w-full px-5" />
          </div>
          <Columna state={state} side="red" />
        </div>
        <Pie state={state} className="mt-8" />
      </div>
    )
  }
  return (
    <div className="flex h-full flex-col px-16 pb-12 pt-10">
      <Cabecera state={state} className="mx-auto w-[900px]" />
      <div className="mt-8 flex items-center gap-8">
        <PlacaEquipo state={state} side="blue" size={76} className="h-[156px] min-w-0 flex-1" />
        <span className="ov-t ov-acento ov-entra" style={{ "--s": 120, "--n": 2 } as CSSProperties}>VS</span>
        <PlacaEquipo state={state} side="red" size={76} className="h-[156px] min-w-0 flex-1" />
      </div>
      <div className="ov-parejas mx-auto mt-9 flex min-h-0 w-[1120px] flex-1 flex-col gap-3">
        {blue.players.map((player, index) => (
          <Panel small key={player.id} turn={index + 3} className="grid max-h-[104px] flex-1 grid-cols-[1fr_220px_1fr] items-center px-10">
            <Texto size={50} align="center">{player.nick || "Por definir"}</Texto>
            <Texto size={28} align="center" className="ov-acento">{LANE_LABEL[player.lane]}</Texto>
            <Texto size={50} align="center">{red.players[index]?.nick || "Por definir"}</Texto>
          </Panel>
        ))}
      </div>
      <div className="mt-7 flex h-[124px] items-stretch justify-center gap-5">
        <Formato state={state} className="h-auto" />
        <Narradores casters={state.casters} />
        <Patrocinador sponsors={state.sponsors} className="min-w-[200px] max-w-[360px]" />
      </div>
    </div>
  )
}

function Eleccion({ state, side, heroes }: { state: DeskState; side: Side; heroes: Map<string, HeroCard> }) {
  const { framed } = useLayout()
  return (
    <div className={cn("flex min-w-0 flex-1 gap-2", side === "red" && "flex-row-reverse")}>
      {state.teams[side].players.map((player, index) => {
        const hero = heroOf(heroes, player.heroSlug)
        if (!framed) {
          return (
            <div key={player.id} className="ov-entra flex min-w-0 flex-1 flex-col gap-2" style={{ "--n": index } as CSSProperties}>
              <Silueta side={side} className="min-h-0 flex-1">
                {hero ? (
                  <img key={hero.slug} src={hero.portraitUrl} alt="" className="ov-acerca h-full w-full object-cover object-top" />
                ) : (
                  <div className="ov-vacio grid h-full place-items-center" style={{ "--n": index } as CSSProperties}>
                    <Texto size={36} align="center" className="ov-suave w-full px-5">{LANE_LABEL[player.lane]}</Texto>
                  </div>
                )}
                <Destello slug={hero?.slug} />
              </Silueta>
              <div className="ov-rotulo h-[112px] px-2 pt-1.5" style={{ "--v": sideColor(side) } as CSSProperties}>
                <Texto size={25} align="center" className="ov-acento h-[36px]">{hero?.name ?? ""}</Texto>
                <Texto size={40} lines={2} height={56} align="center">{player.nick || `Jugador ${index + 1}`}</Texto>
              </div>
            </div>
          )
        }
        return (
          <Panel small key={player.id} className="flex min-w-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1 overflow-hidden" style={{ background: "var(--su2)" }}>
              {hero ? (
                <img key={hero.slug} src={hero.portraitUrl} alt="" className="ov-entra absolute inset-0 h-full w-full object-cover object-top" />
              ) : (
                <div className="ov-vacio grid h-full place-items-center" style={{ "--n": index } as CSSProperties}>
                  <Texto size={36} align="center" className="ov-suave w-full px-2">{LANE_LABEL[player.lane]}</Texto>
                </div>
              )}
              <Destello slug={hero?.slug} />
              <span className="absolute inset-x-0 bottom-0 h-2" style={{ background: side === "blue" ? "var(--az)" : "var(--ro)" }} />
            </div>
            <div className="h-[128px] px-3 pt-2">
              <Texto size={25} align="center" className="ov-acento h-[36px]">{hero?.name ?? ""}</Texto>
              <Texto size={40} lines={2} height={56} align="center">{player.nick || `Jugador ${index + 1}`}</Texto>
            </div>
          </Panel>
        )
      })}
    </div>
  )
}

/** Un equipo del draft en columna: cada personaje es una franja con su ilustración. */
function ColumnaDraft({ state, side, heroes }: { state: DeskState; side: Side; heroes: Map<string, HeroCard> }) {
  const red = side === "red"
  return (
    <div className="flex w-[620px] shrink-0 flex-col gap-4">
      <PlacaEquipo state={state} side={side} size={58} className="h-[128px]" />
      {state.teams[side].players.map((player, index) => {
        const hero = heroOf(heroes, player.heroSlug)
        const align = red ? "left" : "right"
        return (
          <Panel small key={player.id} className="min-h-0 flex-1">
            <div className="ov-lleno absolute inset-0 overflow-hidden">
              {hero && (
                <span data-lado={side} className={cn("ov-corte absolute inset-y-0 w-[56%] overflow-hidden", red ? "right-0" : "left-0")}>
                  <img
                    key={hero.slug}
                    src={hero.artUrl ?? hero.portraitUrl}
                    alt=""
                    className="ov-acerca h-full w-full object-cover"
                    style={{ objectPosition: "50% 16%" }}
                  />
                </span>
              )}
              {!hero && (
                <span
                  aria-hidden
                  data-lado={side}
                  className={cn("ov-corte ov-vacio absolute inset-y-0 w-[56%]", red ? "right-0" : "left-0")}
                  style={{ background: `linear-gradient(${red ? -90 : 90}deg, ${sideColor(side)} -40%, var(--su-a) 75%)`, "--n": index } as CSSProperties}
                />
              )}
              <Destello slug={hero?.slug} />
              <span className={cn("absolute inset-y-0 w-[10px]", red ? "right-0" : "left-0")} style={{ background: red ? "var(--ro)" : "var(--az)" }} />
            </div>
            <div className={cn("relative flex h-full w-[50%] flex-col justify-center px-9", !red && "ml-auto")}>
              <Texto size={26} align={align} className="ov-acento">{hero?.name ?? LANE_LABEL[player.lane]}</Texto>
              <Texto size={50} align={align}>{player.nick || `Jugador ${index + 1}`}</Texto>
            </div>
          </Panel>
        )
      })}
    </div>
  )
}

function DraftLados({ state, heroes }: ScreenProps) {
  const { bans } = useLayout()
  return (
    <div className="flex h-full items-stretch gap-7 px-12 py-9">
      <ColumnaDraft state={state} side="blue" heroes={heroes} />
      <div className="flex min-w-0 flex-1 flex-col items-center justify-between">
        <Cabecera state={state} className="w-full" />
        <div className="text-center">
          <span className="ov-t ov-num ov-acento block" style={{ "--s": 170 } as CSSProperties}>{state.series.bestOf === 1 ? "VS" : scoreText(state)}</span>
          <Placa small tone="accent" turn={2} className="mt-5 h-[76px] justify-center px-10">
            <Texto size={36} align="center">{gameLabel(state)}</Texto>
          </Placa>
        </div>
        <Panel turn={3} className="ov-medio w-full px-4 py-8">
          <Texto size={34} align="center" className="ov-acento">Bans</Texto>
          {SIDES.map((side) => (
            <div key={side} className="mt-5 flex justify-center">
              <Bans state={state} side={side} heroes={heroes} size={bans ? 82 : 90} className={bans ? "!gap-0" : "!gap-2"} />
            </div>
          ))}
        </Panel>
        <Patrocinador sponsors={state.sponsors} className="h-[150px] min-w-[220px] max-w-full" />
      </div>
      <ColumnaDraft state={state} side="red" heroes={heroes} />
    </div>
  )
}

const DRAFTS: Partial<Record<Layout["picks"], ComponentType<ScreenProps>>> = {
  lados: DraftLados,
  medallones: DraftMedallones,
  ventanales: DraftVentanales,
  cristales: DraftCristales,
  protagonista: DraftProtagonista,
}

export function Draft({ state, heroes, battles }: ScreenProps) {
  const single = state.series.bestOf === 1
  const { picks, bans } = useLayout()
  const Own = DRAFTS[picks]
  if (Own) return <Own state={state} heroes={heroes} battles={battles} />
  return (
    <div className={cn("flex h-full gap-6 px-12 pb-10 pt-8", picks === "arriba" ? "flex-col-reverse" : "flex-col")}>
      <div className="flex items-stretch gap-8">
        {SIDES.map((side) => (
          <div key={side} className={cn("flex min-w-0 flex-1 flex-col justify-end gap-5", side === "red" && "order-3")}>
            <PlacaEquipo state={state} side={side} size={66} className="h-[136px]" />
            <Bans state={state} side={side} heroes={heroes} size={bans ? 106 : 116} className={cn("px-4", bans ? "!gap-0" : "!gap-2.5")} />
          </div>
        ))}
        <div className="order-2 flex w-[430px] flex-col items-center gap-4">
          <Cabecera state={state} className="w-full" />
          {!single && <div className="ov-t ov-num" style={{ "--s": 116 } as CSSProperties}>{scoreText(state)}</div>}
          <Placa small tone="accent" turn={2} className="justify-center px-9 py-1">
            <Texto size={32} align="center">{gameLabel(state)}</Texto>
          </Placa>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 gap-8">
        <Eleccion state={state} side="blue" heroes={heroes} />
        <Eleccion state={state} side="red" heroes={heroes} />
      </div>
    </div>
  )
}

/** Franja pegada a la barra del juego, entre el minimapa y la esquina. Las kills y el reloj solo salen si se usan en la mesa. */
export function Marcador({ state }: ScreenProps) {
  const { clock, game, series } = state
  const now = useNow(clock.running)
  const ms = clockMs(clock, now)
  const kills = game.kills.blue + game.kills.red > 0
  const single = series.bestOf === 1
  return (
    <div className="h-full">
      <div className="absolute left-1/2 top-[64px] flex w-[1060px] -translate-x-1/2 items-stretch gap-2.5">
        {SIDES.map((side) => {
          const team = state.teams[side]
          const red = side === "red"
          return (
            <Placa key={side} small tone={side} turn={0} from={red ? "der" : "izq"} className={cn("h-[84px] min-w-0 flex-1 gap-3.5 px-4", red && "order-3 flex-row-reverse")}>
              <Escudo team={team} size={66} />
              <div className={cn("flex min-w-0 flex-1 flex-col justify-center gap-1", red ? "items-end" : "items-start")}>
                <Texto size={38} lines={single ? 2 : 1} height={single ? 76 : 48} align={red ? "right" : "left"} className="w-full">{team.name}</Texto>
                <Ganadas state={state} side={red ? "red" : "blue"} size={18} />
              </div>
              {kills && (
                <span key={game.kills[side]} className={cn("ov-t ov-num ov-late", red ? "ml-4" : "mr-4")} style={{ "--s": 46 } as CSSProperties}>{game.kills[side]}</span>
              )}
            </Placa>
          )
        })}
        <Panel small turn={0} className="order-2 grid w-[176px] shrink-0 place-items-center px-3">
          <Texto size={ms > 0 ? 40 : 32} align="center" className="ov-num w-full">
            {ms > 0 ? formatClock(ms) : single ? "Partida" : `Partida ${gameNumber(state)}`}
          </Texto>
        </Panel>
      </div>
      <Esquina state={state} />
      <FranjaPatrocinio sponsors={state.sponsors} />
    </div>
  )
}

/** Con las estadísticas en pantalla y sin guardar, la serie ya cuenta esta partida: si no, saldría "Gana" con el marcador de antes. */
const scoreAfter = (state: DeskState) => {
  const { winner, rows, gameId } = state.result
  if (gameId || !winner || !rows.length) return scoreText(state)
  const { score, bestOf } = state.series
  return scoreText({ ...state, series: { ...state.series, score: { ...score, [winner]: Math.min(winsNeeded(bestOf), score[winner] + 1) } } })
}

const mvpOf = (rows: DeskRow[]) => rows.find((row) => row.mvp)

function TablaEquipo({ state, side, rows, heroes, turn }: { state: DeskState; side: Side; rows: DeskRow[]; heroes: Map<string, HeroCard>; turn: number }) {
  const gold = rows.some((row) => row.gold > 0)
  const grid = { display: "grid", gridTemplateColumns: `68px 1fr repeat(3, 58px)${gold ? " 92px" : ""}`, columnGap: 10, alignItems: "center" }
  return (
    <Panel turn={turn} className="ov-medio ov-tabla flex min-w-0 flex-1 flex-col">
      <Placa tone={side} small className="ov-etiqueta mx-3 mt-3 h-[84px] px-6">
        <div className="w-full" style={grid}>
          <span className="ov-t ov-num" style={{ "--s": 46 } as CSSProperties}>{state.game.kills[side]}</span>
          <Texto size={38} lines={2} height={78}>{state.teams[side].name}</Texto>
          {["K", "D", "A", ...(gold ? ["Oro"] : [])].map((label) => (
            <Texto key={label} size={28} align="center">{label}</Texto>
          ))}
        </div>
      </Placa>
      <div className="flex min-h-0 flex-1 flex-col px-9 py-3">
        {rows.slice(0, 5).map((row, index) => (
          <div key={index} className="min-h-0 flex-1" style={{ ...grid, borderTop: index ? "3px solid var(--li)" : undefined }}>
            <IconoHeroe hero={heroOf(heroes, row.heroSlug)} size={66} />
            <Texto size={40}>{row.name}</Texto>
            {[row.kills, row.deaths, row.assists].map((value, at) => (
              <Texto key={at} size={40} align="center" className="ov-num">{value}</Texto>
            ))}
            {gold && <Texto size={30} align="center" className="ov-num ov-suave">{thousands(row.gold)}</Texto>}
          </div>
        ))}
      </div>
    </Panel>
  )
}

export function Resultado({ state, heroes }: ScreenProps) {
  const rows = resultRows(state)
  const mvp = mvpOf(rows)
  const hero = heroOf(heroes, mvp?.heroSlug ?? null)
  const { winner, durationSec } = state.result
  const { star } = useLayout()
  return (
    <div className={cn("flex h-full gap-8 px-12 py-10", star === "der" && "flex-row-reverse")}>
      {mvp && (
        <Panel turn={0} from="izq" className="flex w-[430px] shrink-0 flex-col">
          <div className="relative min-h-0 flex-1 overflow-hidden" style={{ background: "var(--su2)" }}>
            {hero && <img src={hero.artUrl ?? hero.portraitUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />}
          </div>
          <div className="px-8 pb-8 text-center">
            <Placa tone="accent" small className="relative z-10 mx-auto -mt-8 h-[72px] w-[200px] justify-center">
              <Texto size={48} align="center">MVP</Texto>
            </Placa>
            <Texto size={64} align="center" className="mt-4">{mvp.name}</Texto>
            <Texto size={30} align="center" className="ov-acento">{hero?.name ?? ""}</Texto>
            <Texto size={64} align="center" className="ov-num mt-2">{mvp.kills} / {mvp.deaths} / {mvp.assists}</Texto>
          </div>
        </Panel>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-7">
        <div className="flex items-center gap-8">
          <Placa tone={winner ?? "surface"} turn={1} className="h-[160px] min-w-0 flex-1 gap-8 px-16">
            {winner && <Escudo team={state.teams[winner]} size={112} />}
            <Texto size={82} className="flex-1" align={winner ? "left" : "center"}>
              {winner ? `Gana ${state.teams[winner].name}` : "Resultado"}
            </Texto>
          </Placa>
          <div className="w-[320px] shrink-0 text-center">
            {state.series.bestOf > 1 && <div className="ov-t ov-num" style={{ "--s": 116 } as CSSProperties}>{scoreAfter(state)}</div>}
            {durationSec > 0 && <Texto size={34} align="center" className="ov-suave ov-num">Duración {minutes(durationSec)}</Texto>}
          </div>
        </div>
        <div className="flex min-h-0 flex-1 gap-6">
          {SIDES.map((side, index) => (
            <TablaEquipo key={side} state={state} side={side} heroes={heroes} turn={index + 2} rows={rows.filter((row) => row.side === side)} />
          ))}
        </div>
        <Patrocinadores sponsors={state.sponsors.slice(0, 3)} />
      </div>
    </div>
  )
}

export function Mvp({ state, heroes }: ScreenProps) {
  const { star, mvp: portrait } = useLayout()
  const rows = resultRows(state)
  const mvp = mvpOf(rows)
  if (!mvp) {
    return (
      <div className="grid h-full place-items-center px-40">
        <Texto size={90} align="center" className="w-full">Todavía no hay MVP</Texto>
      </div>
    )
  }
  const hero = heroOf(heroes, mvp.heroSlug)
  const teamKills = rows.filter((row) => row.side === mvp.side).reduce((sum, row) => sum + row.kills, 0)
  const kda = (mvp.kills + mvp.assists) / Math.max(1, mvp.deaths)
  const facts = [
    { label: "KDA", value: kda.toFixed(1) },
    ...(teamKills ? [{ label: "Participación", value: `${Math.min(100, Math.round(((mvp.kills + mvp.assists) / teamKills) * 100))}%` }] : []),
    ...(mvp.gold ? [{ label: "Oro", value: thousands(mvp.gold) }] : []),
  ]
  const right = star === "der"
  return (
    <div className={cn("flex h-full items-center gap-16 px-20 py-14", right && "flex-row-reverse")}>
      {portrait === "pleno" ? (
        <>
          {hero && (
            <div className={cn("ov-entra absolute inset-y-0 w-[1120px]", right ? "ov-funde-izq right-0" : "ov-funde-der left-0")}>
              <img src={hero.artUrl ?? hero.portraitUrl} alt="" className="ov-acerca h-full w-full object-cover object-top" />
            </div>
          )}
          <div className="w-[720px] shrink-0" />
        </>
      ) : (
        <Panel turn={0} from="izq" className="h-full w-[660px] shrink-0">
          {hero && <img src={hero.artUrl ?? hero.portraitUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />}
        </Panel>
      )}
      <div className="relative min-w-0 flex-1">
        <Placa tone="accent" turn={1} className="h-[110px] w-fit px-14"><Texto size={66}>MVP de la partida</Texto></Placa>
        <Texto size={170} className="mt-8">{mvp.name}</Texto>
        <div className="mt-2 flex items-center gap-6">
          <Escudo team={state.teams[mvp.side]} size={78} />
          <Texto size={48} className="flex-1">{state.teams[mvp.side].name}{hero ? `, con ${hero.name}` : ""}</Texto>
        </div>
        <Panel turn={2} className="mt-12 grid grid-cols-3 px-6 py-9">
          {([["Kills", mvp.kills], ["Muertes", mvp.deaths], ["Asistencias", mvp.assists]] as const).map(([label, value]) => (
            <div key={label} className="text-center">
              <Texto size={130} align="center" className="ov-num">{value}</Texto>
              <Texto size={32} align="center" className="ov-suave">{label}</Texto>
            </div>
          ))}
        </Panel>
        <div className="mt-6 flex gap-6">
          {facts.map((fact, index) => (
            <Panel small key={fact.label} turn={index + 3} className="flex-1 px-6 py-5">
              <Texto size={60} align="center" className="ov-num ov-acento">{fact.value}</Texto>
              <Texto size={26} align="center" className="ov-suave">{fact.label}</Texto>
            </Panel>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Serie({ state, heroes }: ScreenProps) {
  const { games, bestOf } = state.series
  const champion = seriesWinner(state)
  return (
    <div className="flex h-full flex-col px-16 pb-12 pt-10">
      <Cabecera state={state} className="mx-auto w-[900px]" />
      <div className="mt-8 flex items-center gap-8">
        <PlacaEquipo state={state} side="blue" size={66} className="h-[140px] min-w-0 flex-1" />
        <div className="ov-t ov-num" style={{ "--s": 150 } as CSSProperties}>{scoreText(state)}</div>
        <PlacaEquipo state={state} side="red" size={66} className="h-[140px] min-w-0 flex-1" />
      </div>
      <Texto size={40} align="center" className="ov-acento mt-6">
        {champion ? `${state.teams[champion].name} gana la serie` : bestOf === 1 ? "Partida única" : `Mejor de ${bestOf}`}
      </Texto>
      <div className="mt-6 flex min-h-0 flex-1 flex-col justify-center gap-4">
        {games.length === 0 && <Texto size={44} align="center" className="ov-suave">La serie está por comenzar</Texto>}
        {games.slice(-5).map((game, index) => {
          // Los equipos pueden haber jugado del otro lado: cada columna sigue a su equipo.
          const flip = game.blue !== state.teams.blue.teamId
          const left = flip ? "red" : "blue"
          const right = flip ? "blue" : "red"
          const won = (side: Side) => game.winner === state.teams[side].teamId
          return (
            <Panel small key={game.id} turn={index + 2} className="grid max-h-[136px] min-h-0 flex-1 grid-cols-[1fr_360px_1fr] items-center px-8">
              <Escuadra slugs={game.picks[left]} heroes={heroes} won={won("blue")} />
              <div className="text-center">
                <Texto size={28} align="center" className="ov-suave ov-num">
                  Partida {Math.max(0, games.length - 5) + index + 1}{game.durationSec ? `, ${minutes(game.durationSec)}` : ""}
                </Texto>
                <Texto size={56} align="center" className="ov-num">{game.kills[left]} - {game.kills[right]}</Texto>
              </div>
              <Escuadra slugs={game.picks[right]} heroes={heroes} won={won("red")} right />
            </Panel>
          )
        })}
      </div>
    </div>
  )
}

function Escuadra({ slugs, heroes, won, right = false }: { slugs: string[]; heroes: Map<string, HeroCard>; won: boolean; right?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3", !right && "flex-row-reverse")}>
      {slugs.slice(0, 5).map((slug) => <IconoHeroe key={slug} hero={heroes.get(slug)} size={82} />)}
      {won && (
        <Placa small tone="accent" className={cn("h-[56px] px-6", right ? "ml-auto" : "mr-auto")}>
          <Texto size={30}>Ganó</Texto>
        </Placa>
      )}
    </div>
  )
}

export function LlaveCompleta({ state, battles }: ScreenProps) {
  return (
    <div className="flex h-full flex-col px-16 pb-10 pt-8">
      <Cabecera state={state} className="mx-auto w-[900px]" />
      <div className="mt-6 min-h-0 flex-1">
        {battles.length ? (
          <Llave battles={battles} width={1788} height={840} current={state.series.battleId} />
        ) : (
          <div className="grid h-full place-items-center"><Texto size={60} align="center" className="w-full">La llave todavía no está lista</Texto></div>
        )}
      </div>
    </div>
  )
}
