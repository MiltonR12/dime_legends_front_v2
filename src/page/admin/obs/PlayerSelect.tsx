import { useState } from "react"
import { X } from "lucide-react"
import { LANE_LABEL, type DeskPlayer } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select"
import { isPlayerId, playerLabel } from "@/lib/mlbbId"

/** Largo máximo de un nombre en pantalla: el servidor lo corta igual. */
const NICK = 24
const WRITE = "escribir"
const TYPED = "escrito"

const cut = (name: string) => name.slice(0, NICK)

type Props = {
  player: DeskPlayer
  /** Los cinco del equipo que están en la mesa. */
  lineup: DeskPlayer[]
  /** Todos los inscritos, con los suplentes. */
  roster: string[]
  /** Nombre del juego de quienes se inscribieron con su ID. */
  names: Record<string, string>
  onChange: (nick: string) => void
}

/** Quién juega en una línea. Elegir a uno que ya está en otra los intercambia. */
function PlayerSelect({ player, lineup, roster, names, onChange }: Props) {
  const [writing, setWriting] = useState<string | null>(null)
  const lane = LANE_LABEL[player.lane]
  // Solo si se inscribieron con su ID se puede escribir un nombre: el servidor no acepta otro en los demás.
  const byId = roster.some(isPlayerId)
  const options = roster.map((id) => {
    const label = playerLabel(id, names)
    const at = lineup.find((other) => other.nick === cut(label))
    return { id, label, unnamed: isPlayerId(label), lane: at && at.id !== player.id ? LANE_LABEL[at.lane] : null }
  })
  const chosen = options.find((option) => player.nick && cut(option.label) === player.nick)

  if (writing !== null) {
    const save = () => {
      const nick = cut(writing.trim())
      setWriting(null)
      if (nick && nick !== player.nick) onChange(nick)
    }
    return (
      <div className="flex w-full items-center gap-1">
        <Input
          autoFocus
          value={writing}
          maxLength={NICK}
          autoComplete="off"
          aria-label={`Nombre de ${lane}`}
          placeholder="Nombre en el juego"
          onChange={(event) => setWriting(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur()
            if (event.key === "Escape") setWriting(null)
          }}
          className="min-w-0 flex-1"
        />
        {/* Antes del blur del campo: si no, guardaría. */}
        <Button type="button" variant="ghost" size="icon" className="shrink-0" aria-label="Volver a la lista" onPointerDown={(event) => event.preventDefault()} onClick={() => setWriting(null)}>
          <X />
        </Button>
      </div>
    )
  }

  return (
    <Select
      value={chosen?.id ?? (player.nick ? TYPED : "")}
      onValueChange={(value) => {
        const option = options.find((item) => item.id === value)
        if (value === WRITE || option?.unnamed) return setWriting(value === WRITE ? player.nick : "")
        if (option) onChange(cut(option.label))
      }}
    >
      <SelectTrigger aria-label={`Jugador de ${lane}`}>
        <SelectValue placeholder="Elegir jugador">{player.nick || undefined}</SelectValue>
      </SelectTrigger>
      {/* Al pasar a escribir, el foco es del campo nuevo. */}
      <SelectContent>
        <SelectGroup>
          {!chosen && player.nick && <SelectItem value={TYPED}>{player.nick}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.label}
              {option.unnamed ? <span className="text-admin-muted">, sin nombre</span> : option.lane && <span className="text-admin-muted">, en {option.lane}</span>}
            </SelectItem>
          ))}
        </SelectGroup>
        {byId && (
          <>
            <SelectSeparator />
            <SelectItem value={WRITE}>Escribir otro nombre</SelectItem>
          </>
        )}
      </SelectContent>
    </Select>
  )
}

export default PlayerSelect
