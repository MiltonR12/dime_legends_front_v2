import { useNavigate } from "react-router-dom"
import { Loader2 } from "lucide-react"
import type { ReceivedInvite } from "@/app/api/tournament/staff.types"
import { Button } from "@/components/ui/button"
import { useAcceptInvite, useMyInvites, useRejectInvite } from "@/hooks/staff"
import { tournamentHome } from "@/layout/admin/navigation"
import { expiresIn } from "@/lib/date"
import { CustomToast } from "@/lib/handleToast"
import { ROLE_INFO } from "@/lib/tournamentRoles"

type InviteProps = {
  invite: ReceivedInvite
  /** Cualquier respuesta en curso bloquea las demás. */
  busy: boolean
  accepting: boolean
  rejecting: boolean
  onAccept: () => void
  onReject: () => void
}

function Invite({ invite, busy, accepting, rejecting, onAccept, onReject }: InviteProps) {
  const { tournament, invitedBy, role } = invite
  const inviter = invitedBy ? `${invitedBy.firstName} ${invitedBy.lastName}`.trim() : tournament.organizer

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-admin-border px-4 py-3 last:border-0">
      <div className="min-w-0 flex-[1_1_16rem]">
        <p className="break-words text-sm font-medium text-admin-text">{tournament.name}</p>
        <p className="text-[13px] leading-5 text-admin-muted">
          {inviter ? `${inviter} te invita. ` : ""}Rol: {ROLE_INFO[role].label}. {expiresIn(invite.expiresAt)}.
        </p>
      </div>
      <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
        <Button type="button" size="sm" disabled={busy} onClick={onAccept}>
          {accepting && <Loader2 className="animate-spin" />}
          Aceptar
        </Button>
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={onReject}>
          {rejecting && <Loader2 className="animate-spin" />}
          Rechazar
        </Button>
      </div>
    </li>
  )
}

/** Solo aparece cuando hay algo que responder. */
function ReceivedInvites() {
  const navigate = useNavigate()
  const { data: invites = [] } = useMyInvites()
  // Viven aquí y no en cada fila: la fila desaparece al responder y se perdería lo que sigue.
  const accept = useAcceptInvite()
  const reject = useRejectInvite()
  if (invites.length === 0) return null

  return (
    <section className="overflow-hidden rounded-lg border border-admin-accent/50 bg-admin-surface">
      <h2 className="border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">
        {invites.length === 1 ? "Tienes una invitación" : `Tienes ${invites.length} invitaciones`}
      </h2>
      <ul>
        {invites.map((invite) => (
          <Invite
            key={invite._id}
            invite={invite}
            busy={accept.isPending || reject.isPending}
            accepting={accept.isPending && accept.variables === invite.token}
            rejecting={reject.isPending && reject.variables === invite.token}
            onAccept={() =>
              accept.mutate(invite.token, {
                onSuccess: () => {
                  CustomToast.success(`Ya formas parte de ${invite.tournament.name}`)
                  navigate(tournamentHome({ ...invite.tournament, myRole: invite.role }))
                },
              })
            }
            onReject={() => reject.mutate(invite.token, { onSuccess: () => CustomToast.success("Invitación rechazada") })}
          />
        ))}
      </ul>
    </section>
  )
}

export default ReceivedInvites
