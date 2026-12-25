import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Check, Copy, Loader2, UserMinus, X } from "lucide-react"
import FormSection from "@/components/admin/FormSection"
import SearchInput from "@/components/admin/SearchInput"
import ModalDelete from "@/components/modals/ModalDelete"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Hint } from "@/components/ui/tooltip"
import {
  useCancelInvite,
  useCreateInvite,
  useCreatorSearch,
  useLeaveTournament,
  useRemoveOrganizer,
  useTournamentStaff,
} from "@/hooks/staff"
import { CustomToast } from "@/lib/handleToast"

type Person = { firstName: string; lastName: string; avatar?: string | null }
type Action = { kind: "remove" | "cancel" | "leave"; id: string; name: string }

const fullName = (person: Person) => `${person.firstName} ${person.lastName}`.trim()

function Face({ person }: { person: Person }) {
  return (
    <Avatar className="h-8 w-8">
      <AvatarImage src={person.avatar || undefined} alt="" className="object-cover" />
      <AvatarFallback>{person.firstName.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  )
}

const CONFIRM: Record<Action["kind"], { title: (name: string) => string; description: string; confirmLabel: string }> = {
  remove: {
    title: (name) => `¿Quitar a ${name}?`,
    description: "Dejará de administrar este torneo. Puedes volver a invitar a esta persona.",
    confirmLabel: "Quitar",
  },
  cancel: {
    title: (name) => `¿Cancelar la invitación de ${name}?`,
    description: "El enlace que recibió dejará de funcionar.",
    confirmLabel: "Cancelar invitación",
  },
  leave: {
    title: () => "¿Dejar de administrar este torneo?",
    description: "Para volver, quien lo creó tendrá que invitarte de nuevo.",
    confirmLabel: "Dejar el torneo",
  },
}

function TournamentStaff({ tournamentId }: { tournamentId: string }) {
  const navigate = useNavigate()
  const { data: staff } = useTournamentStaff(tournamentId)
  const [query, setQuery] = useState("")
  const [link, setLink] = useState("")
  const [copied, setCopied] = useState(false)
  const [action, setAction] = useState<Action | null>(null)
  const { data: creators = [], isFetching: searching } = useCreatorSearch(query)
  const { mutate: invite, isPending: inviting, variables: invited } = useCreateInvite(tournamentId)
  const cancel = useCancelInvite(tournamentId)
  const remove = useRemoveOrganizer(tournamentId)
  const leave = useLeaveTournament(tournamentId)

  if (!staff) return null

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      CustomToast.info("Copia el enlace a mano")
    }
  }

  const confirm = () => {
    if (!action) return
    const done = (message: string) => ({
      onSuccess: () => {
        setAction(null)
        CustomToast.success(message)
      },
    })
    if (action.kind === "remove") remove.mutate(action.id, done(`${action.name} ya no administra el torneo`))
    if (action.kind === "cancel") cancel.mutate(action.id, done("Invitación cancelada"))
    if (action.kind === "leave") {
      leave.mutate(undefined, {
        onSuccess: () => {
          CustomToast.success("Dejaste el torneo")
          navigate("/admin")
        },
      })
    }
  }

  const text = action && CONFIRM[action.kind]
  const empty = staff.organizers.length === 0 && staff.invites.length === 0

  return (
    <FormSection title="Coorganizadores" description="Hasta 5 personas, contando las invitaciones pendientes. Cada enlace sirve una vez y vence a los 7 días.">
      {staff.isOwner && (
        <div className="space-y-2">
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar un organizador por nombre" className="sm:max-w-none" />
          {query.trim().length >= 2 && (
            <ul className="overflow-hidden rounded-md border border-admin-border bg-admin-surface">
              {creators.length === 0 ? (
                <li className="px-3 py-2.5 text-sm text-admin-muted">{searching ? "Buscando" : "No hay organizadores con ese nombre."}</li>
              ) : (
                creators.map((creator) => (
                  <li key={creator._id} className="border-b border-admin-border last:border-0">
                    <button
                      type="button"
                      disabled={inviting}
                      onClick={() =>
                        invite(creator._id, {
                          onSuccess: (created) => {
                            setQuery("")
                            CustomToast.success(`Invitación lista para ${fullName(creator)}`)
                            if (!created?.path) return
                            const url = `${window.location.origin}${created.path}`
                            setLink(url)
                            copy(url)
                          },
                        })
                      }
                      className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-admin-text transition-colors duration-100 hover:bg-admin-row focus-visible:bg-admin-row focus-visible:outline-none disabled:opacity-60"
                    >
                      <Face person={creator} />
                      <span className="min-w-0 flex-1 truncate">{fullName(creator)}</span>
                      {inviting && invited === creator._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <span className="text-[13px] text-admin-accent-text">Invitar</span>
                      )}
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
          {link && (
            <div className="space-y-1.5">
              <label htmlFor="enlace-invitacion" className="text-[13px] text-admin-muted">
                Envíale este enlace para que acepte
              </label>
              <div className="flex gap-2">
                <Input id="enlace-invitacion" readOnly value={link} onFocus={(event) => event.target.select()} />
                <Button type="button" variant="outline" onClick={() => copy(link)}>
                  {copied ? <Check className="text-admin-success" /> : <Copy />}
                  {copied ? "Copiado" : "Copiar"}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {empty ? (
        <p className="text-sm text-admin-muted">Nadie más administra este torneo.</p>
      ) : (
        <ul className="divide-y divide-admin-border rounded-md border border-admin-border">
          {staff.organizers.map((person) => (
            <li key={person._id} className="flex items-center gap-3 px-3 py-2">
              <Face person={person} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-admin-text">{fullName(person)}</p>
                {!person.active && <p className="text-xs text-admin-warning">Su cuenta ya no es de organizador</p>}
              </div>
              {staff.isOwner && (
                <Hint label="Quitar">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Quitar a ${fullName(person)}`}
                    onClick={() => setAction({ kind: "remove", id: person._id, name: fullName(person) })}
                    className="hover:text-admin-danger"
                  >
                    <UserMinus />
                  </Button>
                </Hint>
              )}
            </li>
          ))}
          {staff.invites.map((item) => (
            <li key={item._id} className="flex items-center gap-3 px-3 py-2">
              <Face person={item.user} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-admin-text">{fullName(item.user)}</p>
                <p className="text-xs text-admin-muted">Invitación pendiente</p>
              </div>
              {staff.isOwner && (
                <Hint label="Cancelar invitación">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Cancelar la invitación de ${fullName(item.user)}`}
                    onClick={() => setAction({ kind: "cancel", id: item._id, name: fullName(item.user) })}
                  >
                    <X />
                  </Button>
                </Hint>
              )}
            </li>
          ))}
        </ul>
      )}

      {!staff.isOwner && (
        <Button type="button" variant="outline" size="sm" onClick={() => setAction({ kind: "leave", id: "", name: "" })}>
          Dejar de administrar
        </Button>
      )}

      <ModalDelete
        isOpen={action !== null}
        onClose={() => setAction(null)}
        onSuccess={confirm}
        pending={cancel.isPending || remove.isPending || leave.isPending}
        title={text?.title(action?.name ?? "")}
        description={text?.description}
        confirmLabel={text?.confirmLabel}
        cancelLabel="Volver"
      />
    </FormSection>
  )
}

export default TournamentStaff
