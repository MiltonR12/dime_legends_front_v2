import { useState } from "react"
import { Check, Copy } from "lucide-react"
import type { Team } from "@/app/api/team/team.types"
import { playerLabel } from "@/lib/mlbbId"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface Props {
  team: Team | null
  /** Lo que abre la ficha. Por defecto, el logo y el nombre del equipo. */
  trigger?: React.ReactNode
}

const initials = (name: string) => name.slice(0, 2).toUpperCase()

function TeamLogo({ team, className }: { team: Team; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarImage src={team.image || undefined} alt="" className="object-cover" />
      <AvatarFallback className="rounded-md">{initials(team.name)}</AvatarFallback>
    </Avatar>
  )
}

function CopyRow({ label, value }: { label: string; value?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    if (!value) return
    await navigator.clipboard.writeText(value).catch(() => undefined)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex items-center gap-3 py-2.5">
      <dt className="w-20 shrink-0 text-[13px] text-admin-muted">{label}</dt>
      <dd className="min-w-0 flex-1 truncate text-sm">{value || "Sin dato"}</dd>
      {value && (
        <Button type="button" variant="ghost" size="icon-sm" onClick={copy} aria-label={copied ? "Copiado" : `Copiar ${label.toLowerCase()}`}>
          {copied ? <Check className="text-admin-success" /> : <Copy />}
        </Button>
      )}
    </div>
  )
}

function ShowTeamModal({ team, trigger }: Props) {
  if (!team) return <span className="text-sm text-admin-muted">Por definir</span>

  const players = team.players ?? []

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <button
            type="button"
            title={`Ver ${team.name}`}
            className="-mx-1.5 flex min-w-0 max-w-full items-center gap-2.5 rounded-md px-1.5 py-1 text-left transition-colors duration-150 hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
          >
            <TeamLogo team={team} className="h-7 w-7 rounded-md" />
            <span className="max-w-40 truncate">{team.name}</span>
          </button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader className="flex-row items-center gap-3">
          <TeamLogo team={team} className="h-11 w-11 rounded-md" />
          <div className="min-w-0">
            <DialogTitle className="truncate">{team.name}</DialogTitle>
            <DialogDescription>
              {players.length} {players.length === 1 ? "jugador" : "jugadores"}
            </DialogDescription>
          </div>
        </DialogHeader>
        <DialogBody className="py-2">
          <dl className="divide-y divide-admin-border">
            <CopyRow label="Capitán" value={team.captain} />
            <CopyRow label="Teléfono" value={team.phone} />
          </dl>
          <h3 className="border-t border-admin-border pb-1 pt-4 text-[13px] text-admin-muted">Jugadores</h3>
          {players.length > 0 ? (
            <ol className="pb-3">
              {players.map((player, index) => (
                <li key={`${player}-${index}`} className="flex items-center gap-3 py-1.5 text-sm">
                  <span className="w-5 text-right tabular-nums text-admin-muted">{index + 1}</span>
                  <span className="truncate">{playerLabel(player, team.playerNames)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="pb-3 text-sm text-admin-muted">No hay jugadores registrados.</p>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export default ShowTeamModal
