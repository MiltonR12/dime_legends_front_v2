import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { DRAFT_ORDER } from "@/broadcast/steps"
import { LANE_LABEL, SIDES, type DeskState, type HeroCard, type Side } from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { Ban, sideColor } from "./formas"
import { Panel, Texto } from "./Lienzo"
import { Cabecera, gameLabel, Patrocinador, PlacaEquipo, type ScreenProps } from "./partes"

type Heroes = Map<string, HeroCard>

const css = (vars: Record<string, string | number>) => vars as CSSProperties

const picksOf = (state: DeskState, side: Side, heroes: Heroes) =>
  state.teams[side].players.map((player, index) => ({
    id: player.id,
    nick: player.nick || `Jugador ${index + 1}`,
    lane: LANE_LABEL[player.lane],
    hero: player.heroSlug ? heroes.get(player.heroSlug) : undefined,
  }))

const score = ({ series }: DeskState) => (series.bestOf === 1 ? "VS" : `${series.score.blue} - ${series.score.red}`)

/** Destello al fijar un personaje. Cambia de clave con él, así se repite en cada elección. */
export const Destello = ({ slug }: { slug?: string }) => (slug ? <span key={slug} aria-hidden className="ov-fija" /> : null)

/** Nombre del jugador en dos renglones si hace falta, siempre con el mismo alto: así las tarjetas quedan parejas. */
const Nick = ({ size, height, children }: { size: number; height: number; children: string }) => (
  <div className="flex items-center" style={{ height }}>
    <Texto size={size} lines={2} height={height} align="center" className="w-full">{children}</Texto>
  </div>
)

export function Bans({ state, side, heroes, size, className }: { state: DeskState; side: Side; heroes: Heroes; size: number; className?: string }) {
  return (
    <div className={cn("flex gap-3", side === "red" && "flex-row-reverse", className)}>
      {state.bans[side].slice(0, 5).map((slug, index) => (
        <Ban key={index} hero={slug ? heroes.get(slug) : undefined} side={side} size={size} />
      ))}
    </div>
  )
}

/** Equipos a los lados y el torneo en el medio. */
function Encabezado({ state, size = 54, className, center }: { state: DeskState; size?: number; className?: string; center?: ReactNode }) {
  return (
    <div className={cn("flex h-[124px] items-stretch gap-8", className)}>
      <PlacaEquipo state={state} side="blue" size={size} className="min-w-0 flex-1" />
      {center ?? <Cabecera state={state} className="w-[540px] shrink-0" />}
      <PlacaEquipo state={state} side="red" size={size} className="min-w-0 flex-1" />
    </div>
  )
}

const PETALS = Array.from({ length: 10 }, (_, index) => index * 36)

/** Flor detrás de cada retrato. Gira muy lento. */
const Flor = ({ turn }: { turn: number }) => (
  <svg aria-hidden viewBox="0 0 300 300" className="ov-corola absolute inset-0 h-full w-full" style={css({ "--n": turn })}>
    <g fill="var(--ac)" opacity="0.55">
      {PETALS.map((angle) => <ellipse key={angle} cx="150" cy="44" rx="43" ry="42" transform={`rotate(${angle} 150 150)`} />)}
    </g>
    <g fill="var(--su)" stroke="var(--ac)" strokeWidth="2.5">
      {PETALS.map((angle) => <ellipse key={angle} cx="150" cy="54" rx="37" ry="38" transform={`rotate(${angle + 18} 150 150)`} />)}
    </g>
  </svg>
)

/** Jardín: cada equipo es un ramo de cinco flores con un personaje en el centro. */
export function DraftMedallones({ state, heroes }: ScreenProps) {
  return (
    <div className="flex h-full flex-col gap-6 px-12 pb-8 pt-9">
      <Encabezado state={state} />
      <div className="flex min-h-0 flex-1 items-center gap-6">
        {SIDES.map((side) => (
          <div key={side} className={cn("flex min-w-0 flex-1 flex-wrap justify-center gap-y-4", side === "red" && "order-3")}>
            {picksOf(state, side, heroes).map(({ id, nick, lane, hero }, index) => (
              <div key={id} className="ov-entra flex w-[33.3%] flex-col items-center" style={css({ "--n": index * 2 + (side === "red" ? 1 : 0) })}>
                <div className={cn("relative h-[276px] w-[276px]", !hero && "ov-vacio")} style={css({ "--n": index })}>
                  <Flor turn={index} />
                  <div className="absolute inset-[34px] overflow-hidden rounded-full" style={{ background: "var(--su2)", boxShadow: `0 0 0 9px ${sideColor(side)}` }}>
                    {hero ? (
                      <img key={hero.slug} src={hero.artUrl ?? hero.portraitUrl} alt="" className="ov-acerca h-full w-full object-cover object-top" />
                    ) : (
                      <span className="grid h-full place-items-center"><Texto size={40} align="center" className="ov-suave w-full px-4">{lane}</Texto></span>
                    )}
                    <Destello slug={hero?.slug} />
                  </div>
                </div>
                <Panel small className="ov-etiqueta relative z-10 -mt-7 w-[244px] px-4 py-1.5">
                  <Texto size={25} align="center" className="ov-acento h-[34px]">{hero?.name ?? lane}</Texto>
                  <Nick size={38} height={54}>{nick}</Nick>
                </Panel>
              </div>
            ))}
          </div>
        ))}
        <div className="order-2 flex w-[196px] shrink-0 flex-col items-center gap-4">
          <Texto size={84} align="center" className="ov-num ov-acento w-full">{score(state)}</Texto>
          <Texto size={27} align="center" lines={2} height={64} className="w-full">{gameLabel(state)}</Texto>
          <div className="flex gap-4">
            {SIDES.map((side) => <Bans key={side} state={state} side={side} heroes={heroes} size={88} className="!flex-col" />)}
          </div>
          <Patrocinador sponsors={state.sponsors} className="h-[104px] w-full !px-3" />
        </div>
      </div>
    </div>
  )
}

/** Roseta de la catedral, con el marcador en el centro. */
const Roseta = ({ children }: { children: ReactNode }) => (
  <div className="relative grid h-[250px] w-[250px] shrink-0 place-items-center">
    <svg aria-hidden viewBox="0 0 250 250" className="ov-corola absolute inset-0 h-full w-full">
      <circle cx="125" cy="125" r="121" fill="var(--su)" stroke="var(--ac)" strokeWidth="6" />
      {Array.from({ length: 12 }, (_, index) => (
        <g key={index} transform={`rotate(${index * 30} 125 125)`}>
          <path d="M125 12c17 12 23 28 21 46l-21 12-21-12c-2-18 4-34 21-46z" fill={index % 2 ? "var(--ro)" : "var(--az)"} stroke="var(--ac)" strokeWidth="2.5" />
          <circle cx="153" cy="22" r="7" fill="var(--ac)" />
        </g>
      ))}
    </svg>
    <span className="absolute h-[128px] w-[128px] rounded-full" style={{ background: "var(--su)", boxShadow: "0 0 0 5px var(--ac)" }} />
    <span className="relative w-[116px]">{children}</span>
  </div>
)

/** Vitral: diez ventanas ojivales. La que no tiene personaje es un vidrio de colores. */
export function DraftVentanales({ state, heroes }: ScreenProps) {
  return (
    <div className="flex h-full flex-col px-10 pb-8 pt-8">
      <Encabezado state={state} />
      <div className="mt-7 flex min-h-0 flex-1 gap-9">
        {SIDES.map((side) => (
          <div key={side} className={cn("flex min-w-0 flex-1 gap-3.5", side === "red" && "flex-row-reverse")}>
            {picksOf(state, side, heroes).map(({ id, nick, lane, hero }, index) => (
              <div key={id} className="ov-entra flex min-w-0 flex-1 flex-col" style={css({ "--n": index + (side === "red" ? 3 : 0) })}>
                <div className="ov-ojiva relative min-h-0 flex-1" style={{ background: "var(--ac)" }}>
                  <div className="ov-ojiva absolute inset-[7px] overflow-hidden" style={{ background: "var(--su)" }}>
                    <span aria-hidden className={cn("ov-vidrio absolute inset-0", !hero && "ov-vacio")} style={css({ "--v": sideColor(side), "--n": index })} />
                    {hero ? (
                      <>
                        <img key={hero.slug} src={hero.portraitUrl} alt="" className="ov-acerca absolute inset-0 h-full w-full object-cover object-top" />
                        <span className="absolute inset-x-0 bottom-0 h-[34%]" style={{ background: `linear-gradient(0deg, ${sideColor(side)}, transparent)`, opacity: 0.75 }} />
                      </>
                    ) : (
                      <span className="absolute inset-x-0 top-[46%] py-1" style={{ background: "var(--su)" }}><Texto size={36} align="center" className="w-full px-2">{lane}</Texto></span>
                    )}
                    <Destello slug={hero?.slug} />
                  </div>
                </div>
                <div className="mt-2 px-2 pb-1 pt-1.5" style={{ background: "var(--su)", borderBottom: `7px solid ${sideColor(side)}` }}>
                  <Texto size={26} align="center" className="ov-acento h-[36px]">{hero?.name ?? ""}</Texto>
                  <Nick size={40} height={56}>{nick}</Nick>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between gap-8">
        <Bans state={state} side="blue" heroes={heroes} size={136} className="flex-1 justify-center !gap-1.5" />
        <Roseta><Texto size={56} align="center" className="ov-num w-full">{score(state)}</Texto></Roseta>
        <Bans state={state} side="red" heroes={heroes} size={136} className="flex-1 justify-center !gap-1.5" />
      </div>
    </div>
  )
}

/** Cuánto baja cada cristal: ninguno queda a la misma altura que el de al lado. */
const DROP = [46, 0, 30, 8, 52]

/** Glaciar: diez cristales inclinados hacia el centro. */
export function DraftCristales({ state, heroes }: ScreenProps) {
  return (
    <div className="relative h-full">
      <div className="absolute inset-x-12 top-8 flex items-center justify-between gap-8">
        <Bans state={state} side="blue" heroes={heroes} size={92} className="min-w-0 flex-1 !gap-0" />
        <Cabecera state={state} className="w-[620px] shrink-0" />
        <Bans state={state} side="red" heroes={heroes} size={92} className="min-w-0 flex-1 !gap-0" />
      </div>
      {SIDES.map((side) => {
        const red = side === "red"
        return picksOf(state, side, heroes).map(({ id, nick, lane, hero }, index) => {
          const left = 28 + index * 176
          return (
            <div key={id} className="ov-entra absolute top-[178px] h-[730px] w-[250px]" style={{ [red ? "right" : "left"]: left, ...css({ "--n": index + (red ? 3 : 0) }) }}>
              <div className={cn("absolute inset-x-0 h-[590px]", red ? "ov-cristal-der" : "ov-cristal-izq")} style={{ top: DROP[index], background: `linear-gradient(200deg, #fff, ${sideColor(side)} 78%)` }}>
                <div className={cn("absolute inset-[6px] overflow-hidden", red ? "ov-cristal-der" : "ov-cristal-izq", !hero && "ov-vacio")} style={{ background: "linear-gradient(200deg, var(--su), var(--su2) 60%, var(--li))", ...css({ "--n": index }) }}>
                  {hero ? (
                    <img key={hero.slug} src={hero.portraitUrl} alt="" className="ov-acerca h-full w-full object-cover object-top" />
                  ) : (
                    <span className="grid h-full place-items-center"><Texto size={40} align="center" className="ov-suave w-full px-12">{lane}</Texto></span>
                  )}
                  <span aria-hidden className="ov-faceta absolute inset-0" />
                  <Destello slug={hero?.slug} />
                </div>
              </div>
              <Panel small className={cn("ov-etiqueta !absolute bottom-0 w-[170px] px-2.5 py-1.5", red ? "right-0" : "left-0")} style={{ borderBottom: `6px solid ${sideColor(side)}` }}>
                <Texto size={23} align="center" className="ov-acento h-[32px]">{hero?.name ?? lane}</Texto>
                <Nick size={36} height={50}>{nick}</Nick>
              </Panel>
            </div>
          )
        })
      })}
      <div className="absolute inset-x-12 bottom-7 flex h-[116px] items-center gap-8">
        <PlacaEquipo state={state} side="blue" size={56} className="h-full min-w-0 flex-1" />
        <div className="w-[330px] shrink-0 text-center">
          <Texto size={84} align="center" className="ov-num ov-acento w-full">{score(state)}</Texto>
          <Texto size={27} align="center" className="w-full">{gameLabel(state)}</Texto>
        </div>
        <PlacaEquipo state={state} side="red" size={56} className="h-full min-w-0 flex-1" />
      </div>
    </div>
  )
}

/** Puesto del último personaje elegido. Al abrir la pantalla se deduce del orden del torneo. */
function useLastPick(slugs: string) {
  const list = slugs.split(",")
  const before = useRef(slugs)
  const [last, setLast] = useState(-1)
  useEffect(() => {
    const old = before.current.split(",")
    before.current = slugs
    const at = slugs.split(",").findIndex((slug, index) => slug && slug !== old[index])
    if (at >= 0) setLast(at)
  }, [slugs])
  return { last, list }
}

function Rama({ state, side, heroes }: { state: DeskState; side: Side; heroes: Heroes }) {
  const red = side === "red"
  const picks = picksOf(state, side, heroes)
  const { last, list } = useLastPick(state.teams[side].players.map((player) => player.heroSlug ?? "").join())
  const order = DRAFT_ORDER.filter((slot) => slot.side === side && slot.kind === "pick").map((slot) => slot.index)
  const at = list[last] ? last : ([...order].reverse().find((index) => list[index]) ?? -1)
  const star = picks[at]
  return (
    <>
      <div className={cn("absolute inset-y-0 w-[760px]", red ? "right-[180px]" : "left-[180px]")}>
        {star?.hero && (
          <div key={star.hero.slug} className="ov-entra ov-funde-lados h-full" data-de={red ? "der" : "izq"}>
            <img src={star.hero.artUrl ?? star.hero.portraitUrl} alt="" className="ov-acerca h-full w-full object-cover object-top" />
          </div>
        )}
      </div>
      <div className={cn("absolute inset-y-8 flex w-[372px] flex-col gap-3.5", red ? "right-10" : "left-10")}>
        {picks.map(({ id, nick, lane, hero }, index) => (
          <Panel small key={id} turn={index + 1} from={red ? "der" : "izq"} className={cn("flex min-h-0 flex-1 items-center gap-5 px-7", red && "flex-row-reverse")}>
            <span className={cn("ov-hoja relative h-[124px] w-[124px] shrink-0 overflow-hidden", !hero && "ov-vacio")} style={{ background: "var(--su2)", boxShadow: `0 0 0 6px ${index === at ? "var(--ac)" : sideColor(side)}`, ...css({ "--n": index }) }}>
              {hero && <img key={hero.slug} src={hero.artUrl ?? hero.portraitUrl} alt="" className="ov-acerca h-full w-full object-cover object-top" />}
              <Destello slug={hero?.slug} />
            </span>
            <span className="min-w-0 flex-1">
              <Texto size={26} align={red ? "right" : "left"} className="ov-acento">{hero?.name ?? lane}</Texto>
              <Texto size={42} align={red ? "right" : "left"}>{nick}</Texto>
            </span>
          </Panel>
        ))}
      </div>
      <div className={cn("absolute bottom-8 w-[430px]", red ? "right-[440px]" : "left-[440px]")}>
        {star?.hero && (
          <div key={star.hero.slug} className="ov-entra mb-5 px-3 text-center" style={{ ...css({ "--n": 3 }), textShadow: "0 3px 14px var(--su), 0 0 34px var(--su)" }}>
            <Texto size={84} align="center">{star.hero.name}</Texto>
            <Texto size={38} align="center">{star.nick}</Texto>
          </div>
        )}
        <PlacaEquipo state={state} side={side} size={52} className="h-[118px] !gap-5 !px-9" />
      </div>
    </>
  )
}

/** Bosque: el último personaje elegido ocupa medio lado; los cinco del equipo cuelgan afuera. */
export function DraftProtagonista({ state, heroes }: ScreenProps) {
  return (
    <div className="relative h-full">
      {SIDES.map((side) => <Rama key={side} state={state} side={side} heroes={heroes} />)}
      <Cabecera state={state} className="!absolute left-[530px] top-8 w-[860px]" />
      <Panel turn={2} className="ov-medio !absolute left-[835px] top-[210px] flex w-[250px] flex-col items-center gap-4 px-5 py-6">
        <Texto size={84} align="center" className="ov-num ov-acento w-full">{score(state)}</Texto>
        <Texto size={27} align="center" lines={2} height={64} className="w-full">{gameLabel(state)}</Texto>
        <div className="flex gap-5">
          {SIDES.map((side) => <Bans key={side} state={state} side={side} heroes={heroes} size={88} className="!flex-col" />)}
        </div>
      </Panel>
      <Patrocinador sponsors={state.sponsors} className="!absolute bottom-8 left-[865px] h-[118px] w-[190px]" />
    </div>
  )
}
