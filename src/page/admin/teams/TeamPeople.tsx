import { useState } from "react"
import { Copy, Link2, RefreshCw, UserMinus } from "lucide-react"
import type { OwnedTeam, TeamMember } from "@/app/api/team/team.types"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Hint } from "@/components/ui/tooltip"
import { useJoinLink, useRemoveMember } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"

const nameOf = (member: TeamMember) => `${member.firstName} ${member.lastName}`.trim()

type Props = { team: OwnedTeam | null; open: boolean; onClose: () => void }

/** Enlace para que los jugadores entren con su cuenta, y quiénes ya entraron. */
function TeamPeople({ team, open, onClose }: Props) {
  const { mutate: getLink, data: code, isPending, reset } = useJoinLink()
  const { mutate: remove, isPending: removing } = useRemoveMember()
  const [leaving, setLeaving] = useState<TeamMember | null>(null)
  const [renewing, setRenewing] = useState(false)
  const url = code ? `${window.location.origin}/equipo/unirse/${code}` : ""

  const close = () => {
    onClose()
    reset()
  }

  const copy = () =>
    navigator.clipboard.writeText(url).then(
      () => CustomToast.success("Enlace copiado"),
      () => CustomToast.error("No se pudo copiar. Selecciona el enlace y cópialo")
    )

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="break-words">Jugadores de {team?.name}</DialogTitle>
            <DialogDescription>Quien entre con el enlace verá el equipo y sus torneos en su cuenta. Solo tú puedes editarlo.</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-5">
            {code ? (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input readOnly value={url} aria-label="Enlace para unirse" onFocus={(event) => event.target.select()} />
                  <Button type="button" onClick={copy}>
                    <Copy /> Copiar
                  </Button>
                </div>
                <Button type="button" variant="ghost" size="sm" disabled={isPending} onClick={() => setRenewing(true)}>
                  <RefreshCw /> Cambiar enlace
                </Button>
              </div>
            ) : (
              <Button type="button" variant="outline" disabled={isPending} onClick={() => team && getLink({ id: team._id })}>
                <Link2 /> Obtener enlace de invitación
              </Button>
            )}

            {team && team.members.length > 0 ? (
              <ul className="divide-y divide-admin-border rounded-lg border border-admin-border">
                {team.members.map((member) => (
                  <li key={member._id} className="flex items-center justify-between gap-3 py-1.5 pl-3 pr-1.5">
                    <span className="truncate text-sm text-admin-text">{nameOf(member)}</span>
                    <Hint label="Quitar del equipo">
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={`Quitar a ${nameOf(member)}`} onClick={() => setLeaving(member)}>
                        <UserMinus />
                      </Button>
                    </Hint>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-admin-muted">Ningún jugador entró todavía con su cuenta.</p>
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>

      <ModalDelete
        isOpen={leaving !== null}
        onClose={() => setLeaving(null)}
        pending={removing}
        title={`¿Quitar a ${leaving ? nameOf(leaving) : ""}?`}
        description="Dejará de ver el equipo en su cuenta. Si todavía tiene el enlace puede volver a entrar: cámbialo para evitarlo."
        confirmLabel="Quitar del equipo"
        onSuccess={() =>
          team &&
          leaving &&
          remove(
            { id: team._id, user: leaving._id },
            {
              onSuccess: () => {
                setLeaving(null)
                CustomToast.success("Jugador quitado del equipo")
              },
            }
          )
        }
      />
      <ModalDelete
        isOpen={renewing}
        onClose={() => setRenewing(false)}
        pending={isPending}
        destructive={false}
        title="¿Cambiar el enlace?"
        description="El enlace anterior dejará de funcionar. Quienes ya entraron siguen en el equipo."
        confirmLabel="Cambiar enlace"
        onSuccess={() => team && getLink({ id: team._id, renew: true }, { onSettled: () => setRenewing(false) })}
      />
    </>
  )
}

export default TeamPeople
