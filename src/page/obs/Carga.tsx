import { LANE_LABEL, SIDES, type DeskPlayer, type DeskState, type HeroCard, type Side } from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { Panel, Placa, Texto, useLayout } from "./Lienzo"
import { BloqueEquipo, gameLabel, PlacaEquipo, type ScreenProps } from "./partes"

type TarjetaProps = { player: DeskPlayer; hero?: HeroCard; side: Side; turn: number; /** Más ancha que alta: usa la ilustración en vez del retrato. */ wide: boolean }

/** Un jugador con su personaje. */
function Tarjeta({ player, hero, side, turn, wide }: TarjetaProps) {
  const image = hero && ((wide && hero.artUrl) || hero.portraitUrl)
  return (
    <Panel small turn={turn} className="ov-tarjeta min-w-0 flex-1">
      <div className="ov-lleno absolute inset-0 overflow-hidden" style={{ background: "var(--su2)" }}>
        {image ? (
          <img key={image} src={image} alt="" className="ov-acerca h-full w-full object-cover object-top" />
        ) : (
          <div className="grid h-[70%] place-items-center">
            <Texto size={46} align="center" className="ov-suave w-full px-4">{LANE_LABEL[player.lane]}</Texto>
          </div>
        )}
        <div className="ov-pie absolute inset-x-0 bottom-0 h-[62%]" />
      </div>
      {image && (
        <div className="absolute inset-x-0 top-[18px] flex justify-center">
          <Placa small tone={side} className="ov-etiqueta h-[42px] px-6"><Texto size={24}>{LANE_LABEL[player.lane]}</Texto></Placa>
        </div>
      )}
      <div className="absolute inset-x-5 bottom-9 text-center">
        <Texto size={25} align="center" className="ov-acento">{hero?.name ?? ""}</Texto>
        <Texto size={52} align="center">{player.nick || "Por definir"}</Texto>
      </div>
      {/* Adorno: el juego no dice cuánto le falta a cada jugador, por eso no lleva número. */}
      <div className="absolute inset-x-14 bottom-6 h-[6px] overflow-hidden" style={{ background: "var(--li)" }}>
        <div className="ov-avance h-full" style={{ background: side === "blue" ? "var(--az)" : "var(--ro)" }} />
      </div>
    </Panel>
  )
}

function Fila({ state, side, heroes }: { state: DeskState; side: Side; heroes: Map<string, HeroCard> }) {
  const { load } = useLayout()
  const red = side === "red"
  const ribbon = load === "cinta"
  const cards = (
    <div className="flex min-h-0 min-w-0 flex-1 gap-4">
      {state.teams[side].players.map((player, index) => (
        <Tarjeta
          key={player.id}
          player={player}
          hero={player.heroSlug ? heroes.get(player.heroSlug) : undefined}
          side={side}
          turn={(red ? 5 : 2) + index}
          wide={ribbon}
        />
      ))}
    </div>
  )
  if (ribbon) {
    return (
      <div className={cn("flex min-h-0 flex-1 gap-4", red ? "flex-col-reverse" : "flex-col")}>
        <PlacaEquipo state={state} side={side} size={54} full className="h-[108px]" />
        {cards}
      </div>
    )
  }
  return (
    <div className={cn("flex min-h-0 flex-1 gap-5", red && load === "diagonal" && "flex-row-reverse")}>
      <BloqueEquipo state={state} side={side} logo={190} size={54} height={132} turn={red ? 4 : 1} className="w-[330px]" />
      {cards}
    </div>
  )
}

/** Mientras carga la partida: un equipo por fila, con su escudo, sus personajes y quién los juega. */
export function Carga({ state, heroes }: ScreenProps) {
  const { name, stage } = state.tournament
  return (
    <div className="flex h-full flex-col gap-5 px-12 py-8">
      <Fila state={state} side={SIDES[0]} heroes={heroes} />
      <div className="flex h-[92px] items-center gap-8">
        <Panel small turn={0} className="flex h-[84px] min-w-0 flex-1 items-center gap-6 px-10">
          <Texto size={38} lines={2} height={76} className="min-w-0 flex-1">{name}</Texto>
          {stage && <Texto size={30} align="right" className="ov-acento max-w-[45%]">{stage}</Texto>}
        </Panel>
        <span className="ov-t ov-acento ov-entra" style={{ "--s": 112, "--n": 3 } as React.CSSProperties}>VS</span>
        <Panel small turn={0} className="flex h-[84px] min-w-0 flex-1 items-center gap-6 px-10">
          <Texto size={30} className="ov-acento min-w-0 flex-1">Cargando la partida</Texto>
          <Texto size={38} align="right" className="max-w-[60%]">{gameLabel(state)}</Texto>
        </Panel>
      </div>
      <Fila state={state} side={SIDES[1]} heroes={heroes} />
    </div>
  )
}
