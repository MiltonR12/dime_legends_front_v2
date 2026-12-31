import { useEffect, useState } from "react"
import { Link, Navigate } from "react-router-dom"
import { createColumnHelper, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { ChevronLeft, ChevronRight, ExternalLink, Trash2, UsersRound, X } from "lucide-react"
import type { AccountRole, AccountUser, UserGroup, UserStatus } from "@/app/api/user/userApi"
import DataTable from "@/components/admin/DataTable"
import EmptyState from "@/components/admin/EmptyState"
import PageHeader from "@/components/admin/PageHeader"
import SearchInput from "@/components/admin/SearchInput"
import StatusBadge from "@/components/admin/StatusBadge"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useAuth } from "@/hooks/auth"
import { useApproveOrganizer, useDeleteUser, useRejectOrganizer, useSetUserRole, useSetUserStatus, useUsers } from "@/hooks/user"
import { CustomToast } from "@/lib/handleToast"
import { isManager, isSuperAdmin, roleLabel } from "@/lib/roles"
import { REVIEW } from "@/lib/status"

const NO_USERS: AccountUser[] = []
const SEARCH_DELAY = 350
const columnHelper = createColumnHelper<AccountUser>()

type RoleValue = AccountRole | "Admin"
type Action = { kind: "disable" | "reject" | "demote" | "promote" | "unmanage" | "delete"; account: AccountUser; role?: AccountRole }

const ROLES: RoleValue[] = ["Admin", "Manager", "Creator"]

const roleValue = (account: AccountUser): RoleValue => ROLES.find((role) => role === account.role?.name) ?? "User"

const GROUPS: { value: UserGroup; label: string; empty: string }[] = [
  { value: "all", label: "Todos", empty: "No se encontró a nadie" },
  { value: "pending", label: "Por aprobar", empty: "No hay solicitudes por aprobar" },
  { value: "users", label: "Usuarios", empty: "No se encontraron usuarios" },
  { value: "organizers", label: "Organizadores", empty: "No se encontraron organizadores" },
  { value: "managers", label: "Administradores", empty: "No se encontraron administradores" },
]

const STATUSES: { value: UserStatus; label: string }[] = [
  { value: "all", label: "Cualquier estado" },
  { value: "enabled", label: "Habilitadas" },
  { value: "disabled", label: "Deshabilitadas" },
]

const fullName = (account: AccountUser) => `${account.firstName} ${account.lastName}`.trim()

const CONFIRM: Record<Action["kind"], { title: (name: string) => string; description: string | ((account: AccountUser) => string); confirmLabel: string }> = {
  disable: {
    title: (name) => `¿Deshabilitar la cuenta de ${name}?`,
    description: "No podrá iniciar sesión hasta que la habilites de nuevo desde esta lista.",
    confirmLabel: "Deshabilitar cuenta",
  },
  reject: {
    title: (name) => `¿Rechazar la solicitud de ${name}?`,
    description: "No podrá organizar torneos. Podrá corregir su página y enviar otra solicitud.",
    confirmLabel: "Rechazar solicitud",
  },
  demote: {
    title: (name) => `¿Quitar a ${name} como organizador?`,
    description: "Pasará a ser usuario: no podrá crear ni manejar sus torneos y su página dejará de mostrarse en el sitio. Sus torneos no se borran y puede volver a pedir su página.",
    confirmLabel: "Quitar organizador",
  },
  promote: {
    title: (name) => `¿Nombrar administrador a ${name}?`,
    description: "Podrá aprobar, quitar y deshabilitar organizadores y usuarios, y crear sus propios torneos. No podrá tocar tu cuenta ni la de otros administradores.",
    confirmLabel: "Nombrar administrador",
  },
  unmanage: {
    title: (name) => `¿Quitar a ${name} como administrador?`,
    description: "Dejará de gestionar organizadores y usuarios. Si pasa a usuario, tampoco podrá manejar sus torneos y su página dejará de mostrarse.",
    confirmLabel: "Quitar administrador",
  },
  delete: {
    title: (name) => `¿Eliminar a ${name}?`,
    description: ({ tournaments = 0 }) =>
      [
        "Se borran su cuenta, su página y sus diseños sin aprobar. Los equipos que no juegan ningún torneo se ocultan.",
        tournaments > 0 && (tournaments === 1 ? "Su torneo no se borra: pasa al superadmin." : `Sus ${tournaments} torneos no se borran: pasan al superadmin.`),
        "Podría registrarse otra vez con el mismo correo. Para impedirlo, deshabilita la cuenta en vez de eliminarla.",
      ]
        .filter(Boolean)
        .join(" "),
    confirmLabel: "Eliminar usuario",
  },
}

function AdminUsersPage() {
  const { user, isLoading } = useAuth()
  const [page, setPage] = useState(1)
  const [typed, setTyped] = useState("")
  const [search, setSearch] = useState("")
  const [group, setGroup] = useState<UserGroup>("all")
  const [state, setState] = useState<UserStatus>("all")
  const superAdmin = isSuperAdmin(user)
  const [action, setAction] = useState<Action | null>(null)
  const { data, isLoading: loadingUsers, isError, refetch } = useUsers(page, { search, group, status: state }, isManager(user))
  const users = data?.items ?? NO_USERS
  const pages = data?.pages ?? 1
  const total = data?.total ?? 0
  const filtered = Boolean(typed) || group !== "all" || state !== "all"

  // Al eliminar a la última persona de la última página, esa página deja de existir.
  useEffect(() => {
    if (page > pages && data) setPage(pages)
  }, [data, page, pages])

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(typed.trim())
      setPage(1)
    }, SEARCH_DELAY)
    return () => clearTimeout(timer)
  }, [typed])

  const setRole = useSetUserRole()
  const setStatus = useSetUserStatus()
  const approve = useApproveOrganizer()
  const reject = useRejectOrganizer()
  const remove = useDeleteUser()
  const busy = setRole.isPending || setStatus.isPending || approve.isPending || reject.isPending || remove.isPending

  const done = (message: string) => ({
    onSuccess: () => {
      setAction(null)
      CustomToast.success(message)
    },
  })

  const confirm = () => {
    if (!action) return
    const { kind, account, role = "User" } = action
    const name = fullName(account)
    if (kind === "disable") setStatus.mutate({ id: account._id, status: false }, done(`Cuenta de ${name} deshabilitada`))
    if (kind === "delete") remove.mutate(account._id, done(`${name} fue eliminado`))
    if (kind === "reject") reject.mutate(account._id, done(`Solicitud de ${name} rechazada`))
    if (kind === "demote") setRole.mutate({ id: account._id, role: "User" }, done(`${name} ahora es usuario`))
    if (kind === "promote" || kind === "unmanage") setRole.mutate({ id: account._id, role: kind === "promote" ? "Manager" : role }, done(`${name} ahora es ${roleLabel(kind === "promote" ? "Manager" : role).toLowerCase()}`))
  }

  /** Nadie se cambia a sí mismo, y un administrador no toca a otro: eso es del superadmin. */
  const isLocked = (account: AccountUser) => {
    const value = roleValue(account)
    return account._id === user?._id || value === "Admin" || (value === "Manager" && !superAdmin)
  }

  const changeRole = (account: AccountUser, next: AccountRole) => {
    const current = roleValue(account)
    if (next === current) return
    if (next === "Manager") return setAction({ kind: "promote", account })
    if (current === "Manager") return setAction({ kind: "unmanage", account, role: next })
    if (next === "User") return setAction({ kind: "demote", account })
    setRole.mutate({ id: account._id, role: next }, done(`${fullName(account)} ahora es organizador`))
  }

  const organizer = (account: AccountUser) => {
    const page = account.page
    const canView = page?.name && page.review !== "rejected" && (
      (page.review === "approved" && page.status) || (account.status !== false && roleValue(account) !== "User")
    )
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {page?._id && canView && (
          <Button asChild size="sm" variant="outline">
            <Link to={`/organizador/${page._id}`} target="_blank" rel="noopener noreferrer" aria-label={`Ver página de ${fullName(account)}`}>
              <ExternalLink /> Ver página
            </Link>
          </Button>
        )}
        {request(account)}
      </div>
    )
  }

  const request = (account: AccountUser) => {
    const review = account.page?.review
    if (roleValue(account) === "Creator") {
      return (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isLocked(account) || busy}
          aria-label={`Quitar a ${fullName(account)} como organizador`}
          onClick={() => setAction({ kind: "demote", account })}
        >
          Quitar organizador
        </Button>
      )
    }
    if (!review) return <span className="text-admin-muted">Sin solicitud</span>
    if (review !== "pending" || roleValue(account) !== "User") return <StatusBadge status={REVIEW[review]} />
    return (
      <div className="flex gap-1.5">
        <Button
          type="button"
          size="sm"
          disabled={busy}
          aria-label={`Aprobar la solicitud de ${fullName(account)}`}
          onClick={() => approve.mutate(account._id, done(`${fullName(account)} ya puede organizar torneos`))}
        >
          Aprobar
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          aria-label={`Rechazar la solicitud de ${fullName(account)}`}
          onClick={() => setAction({ kind: "reject", account })}
        >
          Rechazar
        </Button>
      </div>
    )
  }

  const status = (account: AccountUser) => {
    const active = account.status !== false
    return (
      <label className="flex w-fit items-center gap-2.5">
        <Switch
          checked={active}
          disabled={isLocked(account) || busy}
          aria-label={`Cuenta de ${fullName(account)} habilitada`}
          onCheckedChange={(checked) =>
            checked
              ? setStatus.mutate({ id: account._id, status: true }, done(`Cuenta de ${fullName(account)} habilitada`))
              : setAction({ kind: "disable", account })
          }
        />
        <span className={active ? "text-admin-muted" : "text-admin-danger"}>{active ? "Habilitada" : "Deshabilitada"}</span>
      </label>
    )
  }

  const erase = (account: AccountUser) =>
    !isLocked(account) && (
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        className="text-admin-muted hover:text-admin-danger max-md:h-11 max-md:w-11"
        disabled={busy}
        aria-label={`Eliminar a ${fullName(account)}`}
        title="Eliminar usuario"
        onClick={() => setAction({ kind: "delete", account })}
      >
        <Trash2 />
      </Button>
    )

  const columns = [
    columnHelper.display({
      id: "name",
      header: "Persona",
      cell: ({ row: { original } }) => (
        <div className="min-w-0 max-w-44 sm:max-w-xs">
          <p className="truncate font-medium">{fullName(original)}</p>
          <p className="truncate text-xs text-admin-muted">{original.email}</p>
          {/* En el celular la solicitud y la cuenta van aquí, para no desplazar la tabla de lado. */}
          <div className="mt-2 space-y-2 md:hidden">
            {(original.page?.review || roleValue(original) === "Creator") && organizer(original)}
            <div className="flex items-center gap-2">
              {status(original)}
              {erase(original)}
            </div>
          </div>
        </div>
      ),
    }),
    columnHelper.display({
      id: "role",
      header: "Rol",
      cell: ({ row: { original: account } }) => {
        const value = roleValue(account)
        if (value === "Admin" || (value === "Manager" && !superAdmin)) return <span className="text-admin-muted">{roleLabel(value)}</span>
        return (
          <Select
            value={value}
            disabled={isLocked(account) || busy}
            onValueChange={(next) => changeRole(account, next as AccountRole)}
          >
            <SelectTrigger aria-label={`Rol de ${fullName(account)}`} className="h-9 w-32 text-[13px] sm:w-36 md:h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="User">Usuario</SelectItem>
              <SelectItem value="Creator">Organizador</SelectItem>
              {superAdmin && <SelectItem value="Manager">Administrador</SelectItem>}
            </SelectContent>
          </Select>
        )
      },
    }),
    columnHelper.display({ id: "request", header: "Organizador", cell: ({ row }) => organizer(row.original) }),
    columnHelper.display({ id: "status", header: "Cuenta", cell: ({ row }) => status(row.original) }),
    columnHelper.display({ id: "delete", header: () => <span className="sr-only">Eliminar</span>, cell: ({ row }) => erase(row.original) }),
  ]

  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row._id,
  })

  if (isLoading) return null
  if (!isManager(user)) return <Navigate to="/admin" replace />

  const copy = action && CONFIRM[action.kind]

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader title="Usuarios" description={superAdmin ? "Aprueba y quita organizadores, nombra administradores, y habilita o elimina cuentas." : "Aprueba y quita organizadores, y habilita o elimina cuentas."} />

      <DataTable
        table={table}
        label="Usuarios"
        columnClass={{ request: "hidden md:table-cell", status: "hidden md:table-cell", delete: "hidden w-12 md:table-cell" }}
        loading={loadingUsers}
        error={isError}
        onRetry={() => refetch()}
        toolbar={
          <>
            <SearchInput value={typed} onChange={setTyped} placeholder="Buscar por nombre, correo o página" className="sm:max-w-none sm:flex-1" />
            <Select
              value={group}
              onValueChange={(value) => {
                setGroup(value as UserGroup)
                setPage(1)
              }}
            >
              <SelectTrigger aria-label="Mostrar" className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GROUPS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={state}
              onValueChange={(value) => {
                setState(value as UserStatus)
                setPage(1)
              }}
            >
              <SelectTrigger aria-label="Estado de la cuenta" className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filtered && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setTyped("")
                  setSearch("")
                  setGroup("all")
                  setState("all")
                  setPage(1)
                }}
              >
                <X /> Limpiar
              </Button>
            )}
          </>
        }
        empty={<EmptyState icon={UsersRound} title={GROUPS.find((item) => item.value === group)!.empty} text={filtered ? "Prueba con otro nombre o cambia los filtros." : undefined} />}
        footer={
          <div className="flex items-center justify-between gap-3 text-[13px] text-admin-muted">
            <span className="tabular-nums">
              {total} {total === 1 ? "usuario" : "usuarios"}, página {data?.page ?? 1} de {pages}
            </span>
            <div className="flex gap-1.5">
              <Button type="button" size="icon-sm" variant="outline" aria-label="Página anterior" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
                <ChevronLeft />
              </Button>
              <Button type="button" size="icon-sm" variant="outline" aria-label="Página siguiente" disabled={page >= pages} onClick={() => setPage((current) => current + 1)}>
                <ChevronRight />
              </Button>
            </div>
          </div>
        }
      />

      <ModalDelete
        isOpen={action !== null}
        onClose={() => setAction(null)}
        onSuccess={confirm}
        pending={busy}
        destructive={action?.kind !== "promote"}
        title={copy?.title(fullName(action!.account))}
        description={typeof copy?.description === "function" ? copy.description(action!.account) : copy?.description}
        confirmLabel={copy?.confirmLabel}
      />
    </div>
  )
}

export default AdminUsersPage
