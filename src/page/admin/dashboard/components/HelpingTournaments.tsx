import { useState } from "react"
import { Link } from "react-router-dom"
import { LogOut } from "lucide-react"
import type { MyTournament } from "@/app/api/tournament/tournament.types"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Hint } from "@/components/ui/tooltip"
import { useLeaveTournament } from "@/hooks/staff"
import { useMyTournaments } from "@/hooks/tournament"
import { tournamentHome } from "@/layout/admin/navigation"
import { CustomToast } from "@/lib/handleToast"
import { ROLE_INFO } from "@/lib/tournamentRoles"

/** Torneos de otras personas donde ayuda. Desde aquí también se puede salir. */
function HelpingTournaments() {
  const { data: tournaments = [] } = useMyTournaments()
  const { mutate: leave, isPending } = useLeaveTournament()
  const [leaving, setLeaving] = useState<MyTournament | null>(null)
  const helping = tournaments.flatMap((item) =>
    item.myRole && item.myRole !== "owner" ? [{ item, role: ROLE_INFO[item.myRole] }] : []
  )
  if (helping.length === 0) return null

  return (
    <section className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
      <h2 className="border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">Torneos donde ayudas</h2>
      <ul>
        {helping.map(({ item, role }) => (
          <li key={item._id} className="flex items-center gap-1 border-b border-admin-border pr-2 last:border-0">
            <Link
              to={tournamentHome(item)}
              className="min-w-0 flex-1 px-4 py-2.5 transition-colors duration-100 hover:bg-admin-row/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"
            >
              <span className="block truncate text-sm font-medium text-admin-text">{item.name}</span>
              <span className="block truncate text-xs text-admin-muted">{role.label}</span>
            </Link>
            <Hint label="Dejar de ayudar">
              <Button type="button" variant="ghost" size="icon-sm" aria-label={`Dejar de ayudar en ${item.name}`} onClick={() => setLeaving(item)}>
                <LogOut />
              </Button>
            </Hint>
          </li>
        ))}
      </ul>
      <ModalDelete
        isOpen={leaving !== null}
        onClose={() => setLeaving(null)}
        onSuccess={() =>
          leaving &&
          leave(leaving._id, {
            onSuccess: () => {
              CustomToast.success(`Dejaste ${leaving.name}`)
              setLeaving(null)
            },
          })
        }
        pending={isPending}
        title={`¿Dejar de ayudar en ${leaving?.name}?`}
        description="Para volver, quien lo creó tendrá que invitarte de nuevo."
        confirmLabel="Dejar el torneo"
        cancelLabel="Volver"
      />
    </section>
  )
}

export default HelpingTournaments
