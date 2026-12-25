import type { ReactNode } from "react"
import { Link, Navigate } from "react-router-dom"
import { Lock, TriangleAlert } from "lucide-react"
import EmptyState from "@/components/admin/EmptyState"
import PageLoading from "@/components/admin/PageLoading"
import { Button } from "@/components/ui/button"
import { useTournamentRole } from "@/hooks/staff"
import { canOpen, tournamentHome } from "@/layout/admin/navigation"

type Props = { id: string; segment: string; children: ReactNode }

/** Abre la sección solo si el rol en el torneo la incluye; si no, lleva a la que sí puede ver. */
function TournamentGate({ id, segment, children }: Props) {
  const { role, game, isLoading, isError, refetch } = useTournamentRole(id)

  if (isLoading) return <PageLoading />
  if (isError) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="No se pudo abrir el torneo"
        text="Revisa tu conexión y vuelve a intentarlo."
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            Reintentar
          </Button>
        }
      />
    )
  }
  if (role && canOpen(segment, role)) return children

  const home = role ? tournamentHome({ _id: id, game, myRole: role }) : tournamentHome({ _id: id })
  if (role && home !== tournamentHome({ _id: id })) return <Navigate to={home} replace />

  return (
    <EmptyState
      icon={Lock}
      title="No tienes acceso a este torneo"
      text="Pide a quien lo creó que te invite."
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/admin">Ir al resumen</Link>
        </Button>
      }
    />
  )
}

export default TournamentGate
