import { useEffect, useState } from "react"
import { ChevronsUpDown, Plus } from "lucide-react"
import type { Team } from "@/app/api/team/team.types"
import { LANE_LABEL, SIDES, type DeskEvent, type DeskState, type HeroCard } from "@/broadcast/types"
import { DRAFT_ORDER, sameSlot, type DraftSlot } from "@/broadcast/steps"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { isPlayerId } from "@/lib/mlbbId"
import DetectLab from "./DetectLab"
import HeroPicker from "./HeroPicker"
import LiveDraftCard from "./LiveDraftCard"
import type { DraftMemory } from "./useDraftMemory"
import type { LiveDraft } from "./useLiveDraft"

/** Largo máximo de un nombre en pantalla: el servidor lo corta igual. */
const NICK = 24

const slugAt = (desk: DeskState, { side, kind, index }: DraftSlot) =>
  (kind === "ban" ? desk.bans[side][index] : desk.teams[side].players[index]?.heroSlug) ?? null

const takenHeroes = (desk: DeskState, current: string | null) => {
  const taken = new Set<string>()
  for (const side of SIDES) {
    for (const slug of desk.bans[side]) if (slug) taken.add(slug)
    for (const player of desk.teams[side].players) if (player.heroSlug) taken.add(player.heroSlug)
  }
  if (current) taken.delete(current)
  return taken
}

/** Un equipo inscrito con sus ID no trae nombres: el que sale en pantalla se escribe aquí. */
function NickInput({ nick, label, onSave }: { nick: string; label: string; onSave: (nick: string) => void }) {
  const [value, setValue] = useState(nick)
  const save = () => {
    if (value.trim() !== nick) onSave(value.trim())
  }

  return (
    <Input
      value={value}
      maxLength={NICK}
      aria-label={label}
      placeholder="Nombre"
      onChange={(event) => setValue(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
      className="m-2 w-32 shrink-0 self-center"
    />
  )
}

type Props = {
  desk: DeskState
  teams: Team[]
  heroes: { list: HeroCard[]; map: Map<string, HeroCard> }
  send: (event: DeskEvent) => Promise<boolean>
  memory: DraftMemory
  live: LiveDraft
}

function DraftTab({ desk, teams, heroes, send, memory, live }: Props) {
  const [slot, setSlot] = useState<DraftSlot | null>(null)
  const [askClear, setAskClear] = useState(false)
  // Lo recién elegido, hasta que responda el servidor: así no se puede repetir en el lugar siguiente.
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set())

  // Los iconos se piden al entrar, no al abrir el selector.
  useEffect(() => {
    const id = window.setTimeout(() => {
      for (const hero of heroes.list) new Image().src = hero.iconUrl
    }, 300)
    return () => window.clearTimeout(id)
  }, [heroes.list])

  const open = (next: DraftSlot | null) => {
    setFresh(new Set())
    setSlot(next)
  }

  const pick = (heroSlug: string | null) => {
    if (!slot) return
    const wasEmpty = !slugAt(desk, slot)
    void send({ type: "slot", ...slot, heroSlug })
    if (!heroSlug) return
    // Al llenar uno vacío sigue el turno que toca en el torneo; al cambiar uno, termina.
    const turn = DRAFT_ORDER.findIndex((item) => sameSlot(item, slot))
    const next = DRAFT_ORDER.slice(turn + 1).find((item) => !slugAt(desk, item))
    if (!wasEmpty || !next) return open(null)
    setFresh(new Set([...fresh, heroSlug]))
    setSlot(next)
  }

  const current = slot && slugAt(desk, slot)
  const taken = new Set([...takenHeroes(desk, current), ...[...fresh].filter((slug) => slug !== current)])

  return (
    <div className="space-y-5">
      <LiveDraftCard live={live} memory={memory} heroes={heroes} send={send} />
      <div className="grid gap-7 sm:grid-cols-2">
        {SIDES.map((side) => {
          const team = desk.teams[side]
          const roster = (teams.find((item) => item._id === team.teamId)?.players ?? []).filter(Boolean)
          const playing = new Set(team.players.map((player) => player.nick))
          const bench = roster.filter((name) => !playing.has(name.slice(0, NICK)))
          return (
            <section key={side} className="min-w-0 space-y-3">
              <h2 className="truncate text-sm font-semibold text-admin-text">
                <span className={side === "blue" ? "text-[#7fb0ff]" : "text-[#ff9aa1]"}>{side === "blue" ? "Azul" : "Rojo"}</span>
                {team.name && `, ${team.name}`}
              </h2>
              <div className="grid grid-cols-5 gap-2">
                {desk.bans[side].map((slug, index) => {
                  const hero = slug ? heroes.map.get(slug) : undefined
                  return (
                    <button
                      key={index}
                      type="button"
                      aria-label={hero ? `Ban ${index + 1}: ${hero.name}` : `Elegir ban ${index + 1}`}
                      onClick={() => open({ side, kind: "ban", index })}
                      className="grid aspect-square place-items-center overflow-hidden rounded-md border border-admin-border bg-admin-input text-admin-muted transition-colors duration-150 hover:border-admin-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
                    >
                      {hero ? <img src={hero.iconUrl} alt="" className="h-full w-full object-cover grayscale" /> : <Plus className="h-4 w-4" />}
                    </button>
                  )
                })}
              </div>
              <ul className="space-y-2">
                {team.players.map((player, index) => {
                  const hero = player.heroSlug ? heroes.map.get(player.heroSlug) : undefined
                  return (
                    <li key={player.id} className="flex items-stretch rounded-md border border-admin-border bg-admin-surface">
                      <button
                        type="button"
                        onClick={() => open({ side, kind: "pick", index })}
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-2 text-left transition-colors duration-150 hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"
                      >
                        <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-sm bg-admin-input text-admin-muted">
                          {hero ? <img src={hero.iconUrl} alt="" className="h-full w-full object-cover" /> : <Plus className="h-5 w-5" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm text-admin-text">{player.nick || "Sin jugador"}</span>
                          <span className="block truncate text-[13px] leading-5 text-admin-muted">
                            {LANE_LABEL[player.lane]}{hero ? `, ${hero.name}` : ""}
                          </span>
                        </span>
                      </button>
                      {roster.some(isPlayerId) ? (
                        <NickInput
                          key={player.nick}
                          nick={player.nick}
                          label={`Nombre de ${LANE_LABEL[player.lane]}`}
                          onSave={(nick) => send({ type: "nick", side, index, nick })}
                        />
                      ) : bench.length > 0 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" className="h-auto w-11 md:h-auto" aria-label={`Cambiar a ${player.nick || LANE_LABEL[player.lane]}`}>
                              <ChevronsUpDown />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto">
                            {bench.map((name) => (
                              <DropdownMenuItem key={name} onSelect={() => send({ type: "nick", side, index, nick: name.slice(0, NICK) })}>
                                {name}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
      <Button type="button" variant="outline" onClick={() => setAskClear(true)}>Vaciar draft</Button>
      <DetectLab heroes={heroes} memory={memory} />

      <ModalDelete
        isOpen={askClear}
        onClose={() => setAskClear(false)}
        onSuccess={() => {
          setAskClear(false)
          void send({ type: "clear" })
        }}
        title="¿Vaciar el draft?"
        description="Se quitan los bans y los personajes elegidos. Si el draft está al aire, también desaparecen de la pantalla."
        confirmLabel="Vaciar draft"
      />
      <HeroPicker
        open={slot !== null}
        heroes={heroes.list}
        desk={desk}
        heroOf={(item) => heroes.map.get(slugAt(desk, item) ?? "")}
        active={slot}
        taken={taken}
        onSlot={setSlot}
        onOpenChange={(next) => !next && open(null)}
        onPick={pick}
      />
    </div>
  )
}

export default DraftTab
