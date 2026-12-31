import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { LogOut, Pencil, Plus, Trash2, TriangleAlert, UserPlus, UsersRound } from "lucide-react"
import type { OwnedTeam } from "@/app/api/team/team.types"
import EmptyState from "@/components/admin/EmptyState"
import FormPanel from "@/components/admin/FormPanel"
import PageHeader from "@/components/admin/PageHeader"
import TeamRosterForm from "@/components/form/TeamRosterForm"
import ModalDelete from "@/components/modals/ModalDelete"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/hooks/auth"
import { useDeleteOwnedTeam, useMyTeams, useRemoveMember } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"
import TeamPeople from "./TeamPeople"
import TeamPlayers from "./TeamPlayers"

const NO_TEAMS: OwnedTeam[] = []

type ItemProps = { team: OwnedTeam; onEdit: () => void; onPeople: () => void; onDelete: () => void; onLeave: () => void }

function TeamItem({ team, onEdit, onPeople, onDelete, onLeave }: ItemProps) {
  const owner = team.relation === "owner"
  const playing = (team.inscriptions ?? []).filter(({ tournament }) => tournament.phase !== "finished").length

  return (
    <li className="border-b border-admin-border last:border-0">
      <Accordion type="single" collapsible>
        <AccordionItem value="jugadores" className="border-0">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            <Avatar className="h-10 w-10 rounded-md">
              <AvatarImage src={team.image || undefined} alt="" className="object-cover" />
              <AvatarFallback className="rounded-md">{team.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-[1_1_12rem]">
              <h3 className="truncate text-sm font-medium text-admin-text">
                <Link to={`/equipo/${team._id}`} className="underline-offset-4 hover:underline">
                  {team.name}
                </Link>
              </h3>
              <p className="truncate text-[13px] text-admin-muted">Capitán: {team.captain}</p>
              {team.players.length > 0 ? (
                <AccordionTrigger className="flex-none justify-start gap-1 rounded-sm py-1 text-[13px] text-admin-accent-text underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent">
                  {team.players.length} {team.players.length === 1 ? "jugador" : "jugadores"}
                </AccordionTrigger>
              ) : (
                <p className="text-[13px] text-admin-muted">Sin jugadores</p>
              )}
              {playing > 0 && (
                <Link to="/admin/participaciones" className="text-[13px] text-admin-accent-text underline-offset-4 hover:underline">
                  {playing === 1 ? "Juega 1 torneo" : `Juega ${playing} torneos`}
                </Link>
              )}
            </div>
            <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
              {owner ? (
                <>
                  <Button type="button" variant="ghost" size="sm" onClick={onEdit} aria-label={`Editar ${team.name}`}>
                    <Pencil /> Editar
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={onPeople} aria-label={`Invitar jugadores a ${team.name}`}>
                    <UserPlus /> Invitar
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/torneos">Inscribir en un torneo</Link>
                  </Button>
                  <Button type="button" variant="ghost" size="sm" className="text-admin-danger" onClick={onDelete} aria-label={`Eliminar ${team.name}`}>
                    <Trash2 /> Eliminar
                  </Button>
                </>
              ) : (
                <Button type="button" variant="ghost" size="sm" onClick={onLeave} aria-label={`Salir de ${team.name}`}>
                  <LogOut /> Salir
                </Button>
              )}
            </div>
          </div>
          <AccordionContent className="px-4">
            <TeamPlayers players={team.players} names={team.playerNames} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </li>
  )
}

function MyTeamsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const rawNext = searchParams.get("next")
  const next = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : null
  // Lo pone la inscripción de un torneo. Sin él, quien crea el equipo elige el juego.
  const game = searchParams.get("juego")
  const withIds = game ? game === "mlbb" : undefined
  const minPlayers = Math.min(Math.max(Number(searchParams.get("minimo")) || 5, 1), 10)
  const { data: teams = NO_TEAMS, isLoading, isError, refetch } = useMyTeams()
  const [open, setOpen] = useState(searchParams.get("nuevo") === "1")
  // Se conserva al cerrar para que el título no cambie durante la salida.
  const [selected, setSelected] = useState<OwnedTeam | null>(null)

  const { user } = useAuth()
  const { mutate: leave, isPending: leavingNow } = useRemoveMember()
  const { mutate: deleteTeam, isPending: deleting } = useDeleteOwnedTeam()
  const [deletingTeam, setDeletingTeam] = useState<OwnedTeam | null>(null)
  const [leaving, setLeaving] = useState<OwnedTeam | null>(null)
  const [peopleOf, setPeopleOf] = useState<string | null>(null)
  const [peopleOpen, setPeopleOpen] = useState(false)
  const groups = [
    { title: "A cargo", teams: teams.filter((team) => team.relation === "owner") },
    { title: "Participas", teams: teams.filter((team) => team.relation === "member") },
  ].filter((group) => group.teams.length > 0)

  const edit = (team: OwnedTeam | null) => {
    setSelected(team)
    setOpen(true)
  }

  const finish = () => {
    if (!selected && next) {
      navigate(next)
      return
    }
    setOpen(false)
  }

  return (
    <div className="pagina-corta space-y-5">
      <PageHeader
        title="Mis equipos"
        description="Los equipos que llevas y los equipos donde juegas."
        actions={
          <Button type="button" onClick={() => edit(null)}>
            <Plus /> Crear equipo
          </Button>
        }
      />

      <section aria-label="Equipos" className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
        {isLoading ? (
          <div role="status" aria-label="Cargando equipos" className="space-y-4 p-4">
            {[0, 1, 2].map((n) => (
              <div key={n} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10" />
                <Skeleton className="h-4 w-40" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            icon={TriangleAlert}
            title="No se pudieron cargar tus equipos"
            text="Revisa tu conexión y vuelve a intentarlo."
            action={
              <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                Reintentar
              </Button>
            }
          />
        ) : teams.length === 0 ? (
          <EmptyState icon={UsersRound} title="Todavía no tienes un equipo" text="Crea uno con su logo y sus jugadores, o pide a quien lleva tu equipo el enlace para unirte." />
        ) : (
          groups.map((group) => (
            <div key={group.title} className="border-b border-admin-border last:border-0">
              <h2 className="border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">{group.title}</h2>
              <ul>
                {group.teams.map((team) => (
                  <TeamItem
                    key={team._id}
                    team={team}
                    onEdit={() => edit(team)}
                    onPeople={() => {
                      setPeopleOf(team._id)
                      setPeopleOpen(true)
                    }}
                    onDelete={() => setDeletingTeam(team)}
                    onLeave={() => setLeaving(team)}
                  />
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <FormPanel
        open={open}
        onOpenChange={setOpen}
        title={selected ? `Editar ${selected.name}` : "Crear equipo"}
        description="El capitán es tu cuenta."
      >
        <TeamRosterForm key={selected?._id ?? "nuevo"} team={selected} withIds={selected ? undefined : withIds} minPlayers={minPlayers} onDone={finish} />
      </FormPanel>

      <TeamPeople key={peopleOf} team={teams.find((team) => team._id === peopleOf) ?? null} open={peopleOpen} onClose={() => setPeopleOpen(false)} />
      <ModalDelete
        isOpen={deletingTeam !== null}
        onClose={() => setDeletingTeam(null)}
        pending={deleting}
        title={`¿Eliminar ${deletingTeam?.name}?`}
        description="El equipo dejará de aparecer en las listas y ya no podrá inscribirse. El historial de los torneos se conserva."
        confirmLabel="Eliminar equipo"
        onSuccess={() => {
          if (!deletingTeam) return
          deleteTeam(deletingTeam._id, {
            onSuccess: () => {
              setDeletingTeam(null)
              CustomToast.success("Equipo eliminado")
            },
          })
        }}
      />
      <ModalDelete
        isOpen={leaving !== null}
        onClose={() => setLeaving(null)}
        pending={leavingNow}
        title={`¿Salir de ${leaving?.name}?`}
        description="Dejarás de ver sus torneos y resultados. Para volver necesitarás el enlace del equipo."
        confirmLabel="Salir del equipo"
        onSuccess={() =>
          leaving &&
          user &&
          leave(
            { id: leaving._id, user: user._id },
            {
              onSuccess: () => {
                setLeaving(null)
                CustomToast.success("Saliste del equipo")
              },
            }
          )
        }
      />
    </div>
  )
}

export default MyTeamsPage
