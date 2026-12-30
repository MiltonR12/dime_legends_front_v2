import type { ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { LogOut } from "lucide-react"
import type { OwnedTeam } from "@/app/api/team/team.types"
import FormSection from "@/components/admin/FormSection"
import PageHeader from "@/components/admin/PageHeader"
import StatusBadge from "@/components/admin/StatusBadge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth, useLogout } from "@/hooks/auth"
import { useMyTeams } from "@/hooks/team"
import { isOrganizer, pageReview, roleLabel, roleName } from "@/lib/roles"
import { REVIEW } from "@/lib/status"

const NO_TEAMS: OwnedTeam[] = []
const TEAM_LIMIT = 5

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:gap-4">
      <dt className="shrink-0 text-sm text-admin-muted sm:w-36">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-admin-text">{children}</dd>
    </div>
  )
}

function ProfilePage() {
  const { user } = useAuth()
  const { data: teams = NO_TEAMS, isLoading } = useMyTeams()
  const logout = useLogout()
  const navigate = useNavigate()

  if (!user) return null

  const name = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
  const review = pageReview(user)
  const organizer = isOrganizer(user)

  return (
    <div className="pagina-corta space-y-8">
      <PageHeader title="Mi perfil" description="Tu cuenta, tu página de organizador y tus equipos." />

      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 rounded-lg">
          <AvatarImage src={user.image || undefined} alt="" className="object-cover" />
          <AvatarFallback className="rounded-lg text-lg">{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold leading-6 text-admin-text">{name}</p>
          <p className="truncate text-sm text-admin-muted">{user.email}</p>
          <Badge variant="secondary" className="mt-1.5">
            {roleLabel(roleName(user))}
          </Badge>
        </div>
      </div>

      <div>
        <FormSection title="Datos de la cuenta" description="Son los de tu registro. Por ahora no se pueden cambiar desde aquí.">
          <dl className="-my-3 divide-y divide-admin-border">
            <Detail label="Nombre">{name}</Detail>
            <Detail label="Correo">{user.email}</Detail>
            <Detail label="Teléfono">{user.contact ? `+${user.contact}` : <span className="text-admin-muted">Sin dato</span>}</Detail>
          </dl>
        </FormSection>

        <FormSection title="Página de organizador" description="Es lo que ven los equipos cuando publicas un torneo.">
          {user.page ? (
            <div className="flex flex-wrap items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.page.image || undefined} alt="" className="object-cover" />
                <AvatarFallback>{user.page.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-admin-text">{user.page.name}</p>
                <StatusBadge status={review ? REVIEW[review] : undefined} className="mt-1" />
              </div>
              <Button asChild variant="outline" size="sm">
                <Link to="/admin/organizador">Editar página</Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="text-sm text-admin-muted">
                {organizer ? "Todavía no completaste tu página." : "Para crear torneos necesitas una página aprobada."}
              </p>
              <Button asChild variant="outline" size="sm">
                <Link to="/admin/organizador">{organizer ? "Completar página" : "Pedir página de organizador"}</Link>
              </Button>
            </div>
          )}
        </FormSection>

        <FormSection title="Mis equipos" description="Los que creaste con esta cuenta.">
          {isLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : teams.length === 0 ? (
            <p className="text-sm text-admin-muted">Todavía no tienes un equipo.</p>
          ) : (
            <ul className="-my-2 divide-y divide-admin-border">
              {teams.slice(0, TEAM_LIMIT).map((team) => (
                <li key={team._id} className="flex items-center gap-3 py-2">
                  <Avatar className="h-8 w-8 rounded-md">
                    <AvatarImage src={team.image || undefined} alt="" className="object-cover" />
                    <AvatarFallback className="rounded-md">{team.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1 truncate text-sm text-admin-text">{team.name}</span>
                  <span className="shrink-0 text-[13px] text-admin-muted">
                    {team.players.length} {team.players.length === 1 ? "jugador" : "jugadores"}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Button asChild variant="outline" size="sm">
            <Link to={teams.length === 0 ? "/admin/equipos?nuevo=1" : "/admin/equipos"}>
              {teams.length === 0 ? "Crear equipo" : "Administrar equipos"}
            </Link>
          </Button>
        </FormSection>

        <FormSection title="Sesión">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              logout()
              navigate("/")
            }}
          >
            <LogOut /> Cerrar sesión
          </Button>
        </FormSection>
      </div>
    </div>
  )
}

export default ProfilePage
