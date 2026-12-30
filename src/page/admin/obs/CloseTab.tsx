import { useState } from "react"
import { Loader2, Search, TriangleAlert } from "lucide-react"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { GamePreview, PreviewPlayer, RoomStatus, StaffGame } from "@/app/api/broadcast/games.types"
import { formatClock, seriesWinner, SIDES, type DeskEvent, type DeskNames, type DeskState, type HeroCard, type Side } from "@/broadcast/types"
import FilterTabs from "@/components/admin/FilterTabs"
import SocialImage from "@/components/broadcast/SocialImage"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSetBattleWinner } from "@/hooks/battle"
import { useGameActions, useGames } from "@/hooks/broadcast"
import { playerLabel } from "@/lib/mlbbId"
import { canDo, type TournamentRole } from "@/lib/tournamentRoles"
import { cn } from "@/lib/utils"
import MatchClose from "./MatchClose"
import { Stepper } from "./NumberField"
import { DeskSelect } from "./DeskSelect"
import type { MatchResult } from "./useMatchResult"

/** Página de Moonton donde se crean las salas que guardan su resultado. */
const MATCH_TOOL = "https://play.mobilelegends.com/match/#/"

/** ID de la sala, aunque se pegue dentro del enlace para compartirla. */
const roomIdOf = (text: string) =>
  (text.match(/[0-9a-f]{24}/i)?.[0] ?? text.replace(/[^a-z0-9]/gi, "").slice(0, 40)).toLowerCase()

/** El juego muestra otro número, largo y sin letras, que Moonton no deja consultar. */
const isBattleId = (id: string) => /^\d{15,}$/.test(id)

/** Qué falta para poder leer el resultado de la sala creada desde el panel. */
const ROOM_WAIT: Record<Exclude<RoomStatus, "result">, string> = {
  create: "Tu sala todavía no se abrió en el juego.",
  room: "Tu sala está abierta y espera a los jugadores.",
  battle: "La partida de tu sala se está jugando. Al terminar, sus estadísticas llegan solas.",
  closed: "Tu sala se cerró sin partida. Crea otra junto al cruce.",
  unknown: "Mobile Legends no responde ahora. Seguimos intentando.",
}

const UNSET = "none"
const HIDDEN = "Perfil oculto en el juego"
const keyOf = (row: { side: Side; name: string }) => `${row.side}:${row.name}`

const NAME_OPTIONS: { value: DeskNames; label: string }[] = [
  { value: "game", label: "Del juego" },
  { value: "registered", label: "Del inscrito" },
]

/** Con qué nombre salen los jugadores. Vale para esta partida y las siguientes. */
function NameSwitch({ desk, send }: Pick<Props, "desk" | "send">) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="text-[13px] leading-5 text-admin-muted">Nombre en pantalla</span>
      <FilterTabs label="Nombre en pantalla" value={desk.names} options={NAME_OPTIONS} onChange={(names) => names !== desk.names && void send({ type: "names", names })} />
    </div>
  )
}

type HeroMap = Map<string, HeroCard>
/** Nombre del juego de quienes se inscribieron con su ID. */
type PlayerNames = Record<string, string>
type Actions = ReturnType<typeof useGameActions>

/** Nombre del juego que no está entre los inscritos: en rojo y con a quién asignarlo. */
function UnknownPlayer({ name, roster, playerNames, value, disabled, onAssign }: { name: string; roster: string[]; playerNames: PlayerNames; value?: string; disabled?: boolean; onAssign: (player: string) => void }) {
  return (
    <div className="space-y-2 rounded-md border border-admin-danger/60 bg-admin-danger/10 p-3">
      <p className="flex items-start gap-2 text-sm font-medium text-admin-danger">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span className="min-w-0 break-words">{name} no está inscrito con ese nombre</span>
      </p>
      <DeskSelect
        label="¿Quién es del equipo?"
        value={value ?? UNSET}
        onChange={(player) => player !== UNSET && !disabled && onAssign(player)}
        options={[{ value: UNSET, label: "Sin asignar" }, ...roster.map((player) => ({ value: player, label: playerLabel(player, playerNames) }))]}
      />
    </div>
  )
}

function PlayerLine({ name, note, hero, stats, mvp }: { name: string; note?: string; hero?: HeroCard; stats: [number, number, number]; mvp: boolean }) {
  return (
    <div className="flex items-center gap-3 py-1.5 text-sm">
      <span className="h-9 w-9 shrink-0 overflow-hidden rounded-sm bg-admin-input">{hero && <img src={hero.iconUrl} alt={hero.name} className="h-full w-full object-cover" />}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-admin-text">{name}{mvp && <span className="ml-2 text-[13px] font-medium text-admin-warning">MVP</span>}</span>
        {note && <span className="block truncate text-[13px] leading-4 text-admin-muted">{note}</span>}
      </span>
      <span className="shrink-0 tabular-nums text-admin-text">{stats.join(" / ")}</span>
    </div>
  )
}

/** Partida encontrada: se revisa antes de guardarla. */
function Review({ found, playerNames, desk, heroes, busy, saving, send, onSide, onSave, onCancel }: {
  found: GamePreview
  playerNames: PlayerNames
  desk: DeskState
  heroes: HeroMap
  busy: boolean
  saving: boolean
  send: Props["send"]
  onSide: (swap: boolean) => void
  onSave: (payload: { assignments: { side: Side; name: string; player: string }[]; score: { blue: number; red: number }; swap: boolean }) => void
  onCancel: () => void
}) {
  const [names, setNames] = useState<Record<string, string>>({})
  const { score } = desk.series
  const [next, setNext] = useState({ ...score, [found.winner]: score[found.winner] + 1 })

  const rosterFor = (row: PreviewPlayer) => {
    const taken = new Set(
      found.players.filter((other) => other.side === row.side && other !== row).map((other) => other.player ?? names[keyOf(other)]),
    )
    return found.rosters[row.side].players.filter((player) => !taken.has(player))
  }
  const missing = found.players.filter((row) => !row.player && !row.hidden && !names[keyOf(row)]).length

  return (
    <div className="space-y-5 rounded-lg border border-admin-border bg-admin-surface p-4">
      <div>
        <p className="text-base font-semibold text-admin-text">Ganó {desk.teams[found.winner].name}, {found.kills.blue} a {found.kills.red}</p>
        <p className="text-[13px] leading-5 text-admin-muted">Duró {formatClock(found.durationSec * 1000)}. {found.sure ? "Ya se ve en Resultado y MVP. Falta guardarla." : "Todavía no se guardó nada."}</p>
      </div>

      <div className={cn("space-y-2", !found.sure && "rounded-md border border-admin-warning/60 p-3")}>
        <p className={cn("text-sm", found.sure ? "text-admin-muted" : "font-medium text-admin-warning")}>
          {found.sure
            ? `En el juego, ${desk.teams.blue.name} jugó del lado ${found.swap ? "rojo" : "azul"}.`
            : `No reconocimos los nombres. ¿De qué lado jugó ${desk.teams.blue.name} en el juego?`}
        </p>
        <div className="flex flex-wrap gap-2">
          {([[false, "Lado azul"], [true, "Lado rojo"]] as const).map(([swap, label]) => (
            <Button
              key={label}
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              aria-pressed={found.sure && found.swap === swap}
              className="aria-pressed:border-admin-accent aria-pressed:bg-admin-accent/10"
              onClick={() => onSide(swap)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <NameSwitch desk={desk} send={send} />

      <div className="grid gap-5 sm:grid-cols-2">
        {SIDES.map((side) => (
          <div key={side} className="min-w-0">
            <h3 className="mb-1 truncate text-sm font-semibold text-admin-text">{desk.teams[side].name}</h3>
            {found.players.filter((row) => row.side === side).map((row, index) => {
              const picked = row.player ?? names[keyOf(row)]
              const chosen = picked && playerLabel(picked, playerNames)
              const inGame = desk.names === "game"
              return (
                <div key={index}>
                  <PlayerLine
                    name={(inGame ? row.name || chosen : chosen || row.name) || HIDDEN}
                    note={chosen && row.name && chosen !== row.name ? (inGame ? `Inscrito: ${chosen}` : `En el juego: ${row.name}`) : undefined}
                    hero={row.heroSlug ? heroes.get(row.heroSlug) : undefined}
                    stats={[row.kills, row.deaths, row.assists]}
                    mvp={row.mvp}
                  />
                  {!row.player && !row.hidden && (
                    <UnknownPlayer
                      name={row.name}
                      roster={rosterFor(row)}
                      playerNames={playerNames}
                      value={names[keyOf(row)]}
                      onAssign={(player) => setNames({ ...names, [keyOf(row)]: player })}
                    />
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-[13px] leading-5 text-admin-muted">La serie queda</legend>
        <div className="flex flex-wrap gap-4">
          {SIDES.map((side) => (
            <div key={side} className="space-y-1">
              <p className="max-w-40 truncate text-sm text-admin-text">{desk.teams[side].name}</p>
              <Stepper
                className="w-40"
                label={`Partidas ganadas por ${desk.teams[side].name}`}
                what={`una partida a ${desk.teams[side].name}`}
                max={7}
                value={next[side]}
                onCommit={(value) => setNext((now) => ({ ...now, [side]: value }))}
              />
            </div>
          ))}
        </div>
      </fieldset>

      {missing > 0 && (
        <p className="text-[13px] leading-5 text-admin-muted">
          {missing === 1 ? "Hay 1 jugador sin asignar." : `Hay ${missing} jugadores sin asignar.`} Puedes guardar igual: su nombre del juego sale en la transmisión y no suma en el ranking hasta que lo asignes.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!found.sure || busy || saving}
          onClick={() =>
            onSave({
              swap: found.swap,
              score: next,
              assignments: found.players.flatMap((row) => {
                const player = names[keyOf(row)]
                return !row.player && player ? [{ side: row.side, name: row.name, player }] : []
              }),
            })
          }
        >
          {saving && <Loader2 className="animate-spin" />}
          Guardar partida
        </Button>
        <Button type="button" variant="ghost" disabled={saving} onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  )
}

/** La serie se decidió: avanzar en la llave siempre lo confirma una persona. */
function BracketStep({ desk, battles, role }: { desk: DeskState; battles: TBattle[]; role: TournamentRole }) {
  const setWinner = useSetBattleWinner()
  const side = seriesWinner(desk)
  const battle = battles.find((item) => item._id === desk.series.battleId)
  const team = side && desk.teams[side]
  if (!team?.teamId || !battle) return null
  if (battle.winner === team.teamId) return <p className="text-sm text-admin-success">{team.name} ya avanzó en la llave.</p>
  return (
    <div className="space-y-3 rounded-lg border border-admin-accent bg-admin-accent/10 p-4">
      <p className="text-sm font-medium text-admin-text">
        {team.name} ganó la serie {desk.series.score.blue} a {desk.series.score.red}.
        {battle.winner && " La llave tiene otro ganador."}
      </p>
      {canDo(role, "compete") ? (
        <Button
          type="button"
          disabled={setWinner.isPending}
          onClick={() => setWinner.mutate({ id: battle._id, winner: team.teamId ?? "" })}
        >
          {setWinner.isPending && <Loader2 className="animate-spin" />}
          Avanzar a {team.name} en la llave
        </Button>
      ) : (
        <p className="text-sm text-admin-muted">Pide a un árbitro o administrador que confirme el ganador en la llave.</p>
      )}
    </div>
  )
}

function GameLog({ games, rosterOf, playerNames, heroes, actions, onImage }: {
  games: StaffGame[]
  rosterOf: (teamId: string) => string[]
  playerNames: PlayerNames
  heroes: HeroMap
  actions: Actions
  onImage: (game: StaffGame) => void
}) {
  const [deleting, setDeleting] = useState<StaffGame | null>(null)
  if (!games.length) return <p className="text-sm text-admin-muted">Las partidas que guardes aparecen aquí y en la página del torneo.</p>
  return (
    <ul className="divide-y divide-admin-border rounded-lg border border-admin-border bg-admin-surface">
      {games.map((game) => {
        const unknown = game.players.filter((row) => !row.registered && !row.hidden)
        return (
          <li key={game.id}>
            <details>
              <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent">
                <span className="min-w-0 flex-[1_1_14rem] truncate font-medium text-admin-text">{game.blue.name} {game.kills.blue} a {game.kills.red} {game.red.name}</span>
                {unknown.length > 0 && (
                  <span className="flex items-center gap-1 text-[13px] font-medium text-admin-danger">
                    <TriangleAlert className="h-4 w-4" aria-hidden />
                    {unknown.length === 1 ? "1 sin inscribir" : `${unknown.length} sin inscribir`}
                  </span>
                )}
                <span className="text-[13px] text-admin-muted">Partida {game.number}, ganó {game[game.winner].name}</span>
              </summary>
              <div className="space-y-4 border-t border-admin-border px-4 py-4">
                <p className="text-[13px] text-admin-muted">
                  {new Date(game.playedAt).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })}
                  {game.durationSec > 0 && `, duró ${formatClock(game.durationSec * 1000)}`}
                  {game.matchId ? `, sala ${game.matchId}` : ", escrita a mano"}
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  {SIDES.map((side) => {
                    const rows = game.players.filter((row) => row.side === side)
                    const taken = new Set(rows.filter((row) => row.registered).map((row) => row.name))
                    return (
                      <div key={side} className="min-w-0">
                        <h3 className="mb-1 truncate text-sm font-semibold text-admin-text">{game[side].name}</h3>
                        {rows.map((row, index) => (
                          <div key={index}>
                            <PlayerLine
                              name={row.hidden && !row.registered ? HIDDEN : row.name}
                              note={row.registered && row.gameName && row.gameName !== row.name ? `En el juego: ${row.gameName}` : undefined}
                              hero={row.heroSlug ? heroes.get(row.heroSlug) : undefined}
                              stats={[row.kills, row.deaths, row.assists]}
                              mvp={row.mvp}
                            />
                            {!row.registered && !row.hidden && (
                              <UnknownPlayer
                                name={row.gameName}
                                roster={rosterOf(game[side].id).filter((player) => !taken.has(player))}
                                playerNames={playerNames}
                                disabled={actions.assign.isPending}
                                onAssign={(player) => actions.assign.mutate({ teamId: game[side].id, name: row.gameName, player })}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => onImage(game)}>Imagen para redes</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setDeleting(game)}>Quitar del registro</Button>
                </div>
              </div>
            </details>
          </li>
        )
      })}
      <ModalDelete
        isOpen={deleting !== null}
        pending={actions.remove.isPending}
        title="¿Quitar esta partida del registro?"
        description="Deja de contar en la serie y en el ranking. Si la llave ya avanzó, corrígela en Versus."
        confirmLabel="Quitar partida"
        onClose={() => setDeleting(null)}
        onSuccess={() => deleting && actions.remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
      />
    </ul>
  )
}

type Props = {
  id: string
  desk: DeskState
  heroes: HeroMap
  battles: TBattle[]
  role: TournamentRole
  rosterOf: (teamId: string) => string[]
  playerNames: PlayerNames
  result: MatchResult
  send: (event: DeskEvent) => Promise<boolean>
  /** Espera los cambios que todavía se están enviando. */
  settled: () => Promise<boolean[]>
  onDesk: (state: DeskState) => void
}

function CloseTab({ id, desk, heroes, battles, role, rosterOf, playerNames, result, send, settled, onDesk }: Props) {
  const { data: games = [] } = useGames(id)
  const actions = useGameActions(id, onDesk)
  const [matchId, setMatchId] = useState("")
  const [image, setImage] = useState<StaffGame | null>(null)
  const { room, found, find, searching, reading } = result
  /** Estadísticas de una sala que están en pantalla sin guardar. */
  const unsaved = desk.result.rows.length > 0
  const ready = Boolean(desk.teams.blue.teamId && desk.teams.red.teamId)
  const saved = desk.result.gameId !== null
  const savedGame = games.find((game) => game.id === desk.result.gameId)
  const over = seriesWinner(desk) !== null

  return (
    <div className="space-y-8">
      {saved ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-admin-text">Partida guardada</h2>
              <p className="text-sm text-admin-muted">{desk.teams.blue.name} {desk.series.score.blue} a {desk.series.score.red} {desk.teams.red.name}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {savedGame && <Button type="button" variant="outline" onClick={() => setImage(savedGame)}>Imagen para redes</Button>}
              {!over && <Button type="button" onClick={() => send({ type: "nextGame" })}>Siguiente partida</Button>}
            </div>
          </div>
          {desk.result.rows.length > 0 && <NameSwitch desk={desk} send={send} />}
          <BracketStep desk={desk} battles={battles} role={role} />
        </section>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-admin-text">Leer el resultado del juego</h2>
            {room && !found && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-admin-border bg-admin-surface p-4">
                <p className="min-w-0 flex-[1_1_14rem] text-sm leading-5 text-admin-text">
                  {room.status === "result" ? "La partida de tu sala terminó." : ROOM_WAIT[room.status]}
                </p>
                {room.status !== "closed" && (
                  <Button type="button" className="h-11 md:h-9" variant={room.status === "result" ? "default" : "outline"} disabled={reading} onClick={() => void result.ask()}>
                    {reading && <Loader2 className="animate-spin" />}
                    {room.status === "result" ? "Traer resultado" : "Pedir ahora"}
                  </Button>
                )}
              </div>
            )}
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(event) => {
                event.preventDefault()
                find(matchId)
              }}
            >
              <label className="min-w-[min(100%,14rem)] flex-1 space-y-1.5 text-[13px] leading-5 text-admin-muted">
                <span>ID de la sala</span>
                <Input
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={matchId}
                  placeholder="6619c82f7627cef540df6db3"
                  aria-describedby={isBattleId(matchId) ? "battle-id" : undefined}
                  onChange={(event) => {
                    setMatchId(roomIdOf(event.target.value))
                  }}
                />
              </label>
              <Button type="submit" className="h-11 md:h-9" disabled={!ready || matchId.length < 4 || searching}>
                {searching ? <Loader2 className="animate-spin" /> : <Search />}
                Buscar partida
              </Button>
            </form>
            {isBattleId(matchId) && (
              <p id="battle-id" role="status" className="flex items-start gap-2 text-[13px] leading-5 text-admin-warning">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>Ese parece el Battle ID del juego. El de la sala lleva letras y números.</span>
              </p>
            )}
            {!ready && <p className="text-[13px] leading-5 text-admin-muted">Primero elige el cruce que está en la mesa.</p>}
            <details className="group rounded-md border border-admin-border bg-admin-surface px-3 py-2.5 text-[13px] leading-5 text-admin-muted">
              <summary className="cursor-pointer font-medium text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent">
                ¿De dónde saco el ID de la sala?
              </summary>
              <p className="mt-2">
                No hace falta si creas la sala aquí: antes de jugar toca Crear sala, junto al cruce, y al terminar trae el resultado con un botón.
              </p>
              <p className="mt-2">
                Si la creaste en la{" "}
                <a href={MATCH_TOOL} target="_blank" rel="noreferrer" className="text-admin-accent-text underline underline-offset-4">herramienta oficial</a>
                , copia el ID que sale debajo del código QR. El Battle ID que muestra el juego es otro número y no sirve.
              </p>
              <p className="mt-2">Si ya jugaron en una sala normal, escribe el resultado a mano más abajo.</p>
            </details>
            {found && (
              <Review
                playerNames={playerNames}
                // Al cambiar de lado cambian el ganador y los nombres: se empieza de nuevo.
                key={`${found.matchId}-${found.swap}`}
                found={found}
                desk={desk}
                heroes={heroes}
                busy={searching}
                saving={actions.save.isPending}
                send={send}
                onSide={result.confirmSide}
                onCancel={result.discard}
                onSave={(payload) =>
                  actions.save.mutate(
                    { matchId: found.matchId, ...payload },
                    {
                      onSuccess: () => {
                        result.forget(found.matchId)
                        setMatchId("")
                      },
                    },
                  )
                }
              />
            )}
          </section>
          {unsaved && !found && !reading && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-admin-warning/60 bg-admin-surface p-4">
              <p className="min-w-0 flex-[1_1_14rem] text-sm leading-5 text-admin-text">
                Hay estadísticas en pantalla sin guardar. Busca la partida para guardarla, o quítalas para escribir el resultado a mano.
              </p>
              <Button type="button" variant="outline" className="h-11 md:h-9" onClick={result.discard}>Quitar de la pantalla</Button>
            </section>
          )}
          {/* Con estadísticas de la sala en pantalla, lo escrito a mano no se vería. */}
          {!unsaved && !found && <section className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-admin-text">O escribirlo a mano</h2>
              <p className="text-[13px] leading-5 text-admin-muted">Sale en Resultado y MVP a medida que lo escribes.</p>
            </div>
            <MatchClose desk={desk} heroes={heroes} send={send} />
            <Button type="button" className="h-11 md:h-9" disabled={!ready || !desk.result.winner || actions.save.isPending} onClick={() => settled().then((sent) => sent.every(Boolean) && actions.save.mutate({}))}>
              {actions.save.isPending && <Loader2 className="animate-spin" />}
              Guardar partida
            </Button>
          </section>}
          {over && <BracketStep desk={desk} battles={battles} role={role} />}
        </>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Registro de partidas</h2>
        <GameLog games={games} rosterOf={rosterOf} playerNames={playerNames} heroes={heroes} actions={actions} onImage={setImage} />
      </section>

      <SocialImage game={image} desk={desk} heroes={heroes} onClose={() => setImage(null)} />
    </div>
  )
}

export default CloseTab
