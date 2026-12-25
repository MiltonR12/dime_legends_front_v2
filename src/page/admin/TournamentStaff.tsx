import { useId, useRef, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Check, Copy, Loader2, Send, UserMinus, X } from "lucide-react"
import type { CreatorHit, StaffInvite } from "@/app/api/tournament/staff.types"
import FormSection from "@/components/admin/FormSection"
import ModalDelete from "@/components/modals/ModalDelete"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Hint } from "@/components/ui/tooltip"
import {
  useCancelInvite,
  useChangeStaffRole,
  useCreateInvite,
  useCreatorSearch,
  useLeaveTournament,
  useRemoveOrganizer,
  useResendInvite,
  useTournamentStaff,
} from "@/hooks/staff"
import { expiresIn } from "@/lib/date"
import { CustomToast } from "@/lib/handleToast"
import { ROLE_INFO, rolesFor, type StaffRole } from "@/lib/tournamentRoles"

type Person = { firstName: string; lastName: string; avatar?: string | null }
type Action = { kind: "remove" | "cancel" | "leave"; id: string; name: string }

const EMAIL = /^\S+@\S+\.\S+$/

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
    description: "Dejará de tener acceso a este torneo. Puedes volver a invitar a esta persona.",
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

/** Avisa si el correo salió; si no, la invitación igual sirve con el enlace. */
const tellSent = ({ emailSent, name }: { emailSent: boolean; name: string }) =>
  emailSent
    ? CustomToast.success(`Invitación enviada a ${name}`)
    : CustomToast.warning(`El correo no salió. Copia el enlace de ${name} y envíaselo`)

function InviteForm({ tournamentId, game }: { tournamentId: string; game?: string }) {
  const id = useId()
  const [text, setText] = useState("")
  const [person, setPerson] = useState<CreatorHit | null>(null)
  const [role, setRole] = useState<StaffRole>("admin")
  const [error, setError] = useState("")
  const query = person || text.includes("@") ? "" : text
  const { data: found = [], isFetching } = useCreatorSearch(query)
  const { mutate: invite, isPending } = useCreateInvite(tournamentId)

  const input = useRef<HTMLInputElement>(null)

  const choose = (value: CreatorHit | null) => {
    setPerson(value)
    setText("")
    setError("")
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const email = text.trim()
    if (!person && !EMAIL.test(email)) {
      setError("Escribe un correo completo, como nombre@correo.com, o elige a alguien de la lista.")
      return
    }
    invite(person ? { userId: person._id, role } : { email, role }, {
      onSuccess: (sent) => {
        choose(null)
        tellSent(sent)
      },
    })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor={`${id}-persona`} className="text-sm font-medium text-admin-text">
          {person ? "Persona" : "Correo de la persona"}
        </label>
        {person ? (
          <div className="flex items-center gap-3 rounded-md border border-admin-border-strong bg-admin-surface py-1.5 pl-3 pr-1.5">
            <Face person={{ ...person, avatar: person.pageImage || person.avatar }} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-admin-text">{person.pageName}</span>
              <span className="block truncate text-xs text-admin-muted">{fullName(person)}</span>
            </span>
            <Button
              id={`${id}-persona`}
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Quitar a ${fullName(person)} y elegir a otra persona`}
              onClick={() => {
                choose(null)
                window.setTimeout(() => input.current?.focus())
              }}
            >
              <X />
            </Button>
          </div>
        ) : (
          <>
            <Input
              ref={input}
              id={`${id}-persona`}
              type="text"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setError("")
              }}
              placeholder="nombre@correo.com"
              aria-invalid={!!error}
              aria-describedby={`${id}-ayuda`}
            />
            <p id={`${id}-ayuda`} className={error ? "text-[13px] text-admin-danger" : "text-[13px] text-admin-muted"}>
              {error || "El de su cuenta en la web. Si organiza torneos, también puedes buscar por su nombre o el de su página."}
            </p>
          </>
        )}
        {query.trim().length >= 2 && (
          <ul className="overflow-hidden rounded-md border border-admin-border bg-admin-surface">
            {found.length === 0 ? (
              <li className="px-3 py-2.5 text-sm text-admin-muted">
                {isFetching ? "Buscando" : "Ningún organizador se llama así. Si no organiza torneos, escribe su correo."}
              </li>
            ) : (
              found.map((item) => (
                <li key={item._id} className="border-b border-admin-border last:border-0">
                  <button
                    type="button"
                    onClick={() => choose(item)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors duration-100 hover:bg-admin-row focus-visible:bg-admin-row focus-visible:outline-none"
                  >
                    <Face person={{ ...item, avatar: item.pageImage || item.avatar }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-admin-text">{item.pageName}</span>
                      <span className="block truncate text-xs text-admin-muted">{fullName(item)}</span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-admin-text">Qué podrá hacer</legend>
        <RadioGroup value={role} onValueChange={(value) => setRole(value as StaffRole)} className="gap-0 overflow-hidden rounded-md border border-admin-border">
          {rolesFor(game).map((item) => (
            <label
              key={item}
              htmlFor={`${id}-${item}`}
              className="flex cursor-pointer items-start gap-3 border-b border-admin-border px-3 py-2.5 transition-colors duration-100 last:border-0 hover:bg-admin-row/40 has-[[data-state=checked]]:bg-admin-row/60"
            >
              <RadioGroupItem id={`${id}-${item}`} value={item} className="mt-0.5 shrink-0" />
              <span className="min-w-0">
                <span className="block text-sm text-admin-text">{ROLE_INFO[item].label}</span>
                <span className="block text-[13px] leading-5 text-admin-muted">{ROLE_INFO[item].text}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </fieldset>

      <Button type="submit" disabled={isPending} className="max-sm:w-full">
        {isPending ? <Loader2 className="animate-spin" /> : <Send />}
        {isPending ? "Enviando" : "Enviar invitación"}
      </Button>
    </form>
  )
}

const INVITE_STATE = {
  pending: { tone: "text-admin-muted", text: (invite: StaffInvite) => `Pendiente. ${expiresIn(invite.expiresAt)}`, resend: "Reenviar" },
  expired: { tone: "text-admin-warning", text: () => "La invitación venció", resend: "Reenviar" },
  rejected: { tone: "text-admin-danger", text: () => "Rechazó la invitación", resend: "Volver a invitar" },
}

type InviteRowProps = { invite: StaffInvite; tournamentId: string; isOwner: boolean; onCancel: () => void }

function InviteRow({ invite, tournamentId, isOwner, onCancel }: InviteRowProps) {
  const { mutate: resend, isPending } = useResendInvite(tournamentId)
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const name = fullName(invite.user)
  const state = INVITE_STATE[invite.state]
  const url = invite.path ? `${window.location.origin}${invite.path}` : ""

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setManual(true)
    }
  }

  return (
    <li className="space-y-2 px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Face person={invite.user} />
        <div className="min-w-0 flex-[1_1_11rem]">
          <p className="truncate text-sm text-admin-text">{name}</p>
          <p className="break-words text-xs leading-5 text-admin-muted">
            {ROLE_INFO[invite.role].label}. <span className={state.tone}>{state.text(invite)}</span>
          </p>
          {invite.user.email && <p className="truncate text-xs leading-5 text-admin-muted">{invite.user.email}</p>}
        </div>
        {isOwner && (
          <div className="flex items-center gap-1 max-sm:w-full">
            {url && (
              <Button type="button" variant="outline" size="sm" onClick={copy} aria-label={`Copiar el enlace de ${name}`} className="max-sm:flex-1">
                {copied ? <Check className="text-admin-success" /> : <Copy />}
                {copied ? "Copiado" : "Copiar enlace"}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              aria-label={`${state.resend}: ${name}`}
              onClick={() => resend(invite._id, { onSuccess: tellSent })}
              className="max-sm:flex-1"
            >
              {isPending ? <Loader2 className="animate-spin" /> : <Send />}
              {state.resend}
            </Button>
            <Hint label={invite.state === "pending" ? "Cancelar invitación" : "Quitar de la lista"}>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={invite.state === "pending" ? `Cancelar la invitación de ${name}` : `Quitar de la lista a ${name}`}
                onClick={onCancel}
              >
                <X />
              </Button>
            </Hint>
          </div>
        )}
      </div>
      {manual && url && (
        <Input readOnly autoFocus value={url} aria-label={`Enlace de ${name}`} onFocus={(event) => event.target.select()} />
      )}
    </li>
  )
}

function TournamentStaff({ tournamentId, game }: { tournamentId: string; game?: string }) {
  const navigate = useNavigate()
  const { data: staff } = useTournamentStaff(tournamentId)
  const [action, setAction] = useState<Action | null>(null)
  const cancel = useCancelInvite(tournamentId)
  const remove = useRemoveOrganizer(tournamentId)
  const changeRole = useChangeStaffRole(tournamentId)
  const leave = useLeaveTournament()

  if (!staff) return null

  const { isOwner, organizers, invites, max } = staff
  const full = organizers.length + invites.filter((item) => item.state === "pending").length >= max

  const confirm = () => {
    if (!action) return
    const done = (message: string) => ({
      onSuccess: () => {
        setAction(null)
        CustomToast.success(message)
      },
    })
    if (action.kind === "remove") remove.mutate(action.id, done(`${action.name} ya no tiene acceso al torneo`))
    if (action.kind === "cancel") cancel.mutate(action.id, done("Invitación cancelada"))
    if (action.kind === "leave") {
      leave.mutate(tournamentId, {
        onSuccess: () => {
          CustomToast.success("Dejaste el torneo")
          navigate("/admin")
        },
      })
    }
  }

  // Una vencida o rechazada ya no sirve: se quita de la lista sin preguntar.
  const askCancel = (invite: StaffInvite) =>
    invite.state === "pending"
      ? setAction({ kind: "cancel", id: invite._id, name: fullName(invite.user) })
      : cancel.mutate(invite._id)

  const text = action && CONFIRM[action.kind]

  return (
    <FormSection
      title="Coorganizadores"
      description={`Hasta ${max} personas, contando las invitaciones pendientes. Necesitan una cuenta en la web, aunque no sean organizadores.`}
    >
      {organizers.length === 0 && invites.length === 0 ? (
        !isOwner && <p className="text-sm text-admin-muted">Nadie más ayuda en este torneo.</p>
      ) : (
        <ul className="divide-y divide-admin-border rounded-md border border-admin-border">
          {organizers.map((person) => (
            <li key={person._id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
              <Face person={person} />
              <div className="min-w-0 flex-[1_1_11rem]">
                <p className="truncate text-sm text-admin-text">{fullName(person)}</p>
                {!person.active ? (
                  <p className="text-xs text-admin-warning">Su cuenta está deshabilitada</p>
                ) : (
                  person.pageName && <p className="truncate text-xs text-admin-muted">{person.pageName}</p>
                )}
              </div>
              {isOwner ? (
                <div className="flex items-center gap-1 max-sm:w-full">
                  <Select
                    value={person.role}
                    disabled={changeRole.isPending}
                    onValueChange={(role: StaffRole) =>
                      changeRole.mutate(
                        { userId: person._id, role },
                        { onSuccess: () => CustomToast.success(`Nuevo rol de ${fullName(person)}: ${ROLE_INFO[role].label}`) }
                      )
                    }
                  >
                    <SelectTrigger aria-label={`Rol de ${fullName(person)}`} className="w-36 shrink-0 max-sm:flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      {rolesFor(game).map((role) => (
                        <SelectItem key={role} value={role}>
                          {ROLE_INFO[role].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                </div>
              ) : (
                <span className="shrink-0 text-[13px] text-admin-muted">{ROLE_INFO[person.role].label}</span>
              )}
            </li>
          ))}
          {invites.map((invite) => (
            <InviteRow key={invite._id} invite={invite} tournamentId={tournamentId} isOwner={isOwner} onCancel={() => askCancel(invite)} />
          ))}
        </ul>
      )}

      {isOwner &&
        (full ? (
          <p className="text-sm text-admin-muted">Ya hay {max} personas o invitaciones. Quita una para invitar a otra.</p>
        ) : (
          <InviteForm tournamentId={tournamentId} game={game} />
        ))}

      {!isOwner && (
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
