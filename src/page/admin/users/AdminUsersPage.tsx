import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { createColumnHelper, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { ChevronLeft, ChevronRight, UsersRound } from "lucide-react"
import type { AccountUser } from "@/app/api/user/userApi"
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
import { useApproveOrganizer, useRejectOrganizer, useSetUserRole, useSetUserStatus, useUsers } from "@/hooks/user"
import { CustomToast } from "@/lib/handleToast"
import { isSuperAdmin } from "@/lib/roles"
import { REVIEW } from "@/lib/status"

const NO_USERS: AccountUser[] = []
const SEARCH_DELAY = 350
const columnHelper = createColumnHelper<AccountUser>()

type RoleValue = "User" | "Creator" | "Admin"
type Action = { kind: "disable" | "reject" | "demote"; account: AccountUser }

const roleValue = (account: AccountUser): RoleValue => {
  if (account.role?.name === "Admin") return "Admin"
  if (account.role?.name === "Creator") return "Creator"
  return "User"
}

const fullName = (account: AccountUser) => `${account.firstName} ${account.lastName}`.trim()

const CONFIRM: Record<Action["kind"], { title: (name: string) => string; description: string; confirmLabel: string }> = {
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
    description: "Pasará a ser usuario y su página dejará de mostrarse en el sitio.",
    confirmLabel: "Quitar rol",
  },
}

function AdminUsersPage() {
  const { user, isLoading } = useAuth()
  const [page, setPage] = useState(1)
  const [typed, setTyped] = useState("")
  const [search, setSearch] = useState("")
  const [action, setAction] = useState<Action | null>(null)
  const { data, isLoading: loadingUsers, isError, refetch } = useUsers(page, search, isSuperAdmin(user))
  const users = data?.items ?? NO_USERS
  const pages = data?.pages ?? 1
  const total = data?.total ?? 0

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
  const busy = setRole.isPending || setStatus.isPending || approve.isPending || reject.isPending

  const done = (message: string) => ({
    onSuccess: () => {
      setAction(null)
      CustomToast.success(message)
    },
  })

  const confirm = () => {
    if (!action) return
    const { kind, account } = action
    const name = fullName(account)
    if (kind === "disable") setStatus.mutate({ id: account._id, status: false }, done(`Cuenta de ${name} deshabilitada`))
    if (kind === "reject") reject.mutate(account._id, done(`Solicitud de ${name} rechazada`))
    if (kind === "demote") setRole.mutate({ id: account._id, role: "User" }, done(`${name} ahora es usuario`))
  }

  const isLocked = (account: AccountUser) => account._id === user?._id || account.role?.name === "Admin"

  const request = (account: AccountUser) => {
    const review = account.page?.review
    if (!review) return <span className="text-admin-muted">Sin solicitud</span>
    if (review !== "pending" || account.role?.name === "Admin") return <StatusBadge status={REVIEW[review]} />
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
            {original.page?.review && request(original)}
            {status(original)}
          </div>
        </div>
      ),
    }),
    columnHelper.display({
      id: "role",
      header: "Rol",
      cell: ({ row: { original: account } }) => {
        const value = roleValue(account)
        if (value === "Admin") return <span className="text-admin-muted">Superadmin</span>
        return (
          <Select
            value={value}
            disabled={isLocked(account) || busy}
            onValueChange={(next) => {
              if (next === "User") setAction({ kind: "demote", account })
              if (next === "Creator") setRole.mutate({ id: account._id, role: next }, done(`${fullName(account)} ahora es organizador`))
            }}
          >
            <SelectTrigger aria-label={`Rol de ${fullName(account)}`} className="h-9 w-32 text-[13px] sm:w-36 md:h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="User">Usuario</SelectItem>
              <SelectItem value="Creator">Organizador</SelectItem>
            </SelectContent>
          </Select>
        )
      },
    }),
    columnHelper.display({ id: "request", header: "Solicitud", cell: ({ row }) => request(row.original) }),
    columnHelper.display({ id: "status", header: "Cuenta", cell: ({ row }) => status(row.original) }),
  ]

  const table = useReactTable({
    data: users,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row._id,
  })

  if (isLoading) return null
  if (!isSuperAdmin(user)) return <Navigate to="/admin" replace />

  const copy = action && CONFIRM[action.kind]

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader title="Usuarios" description="Aprueba organizadores, cambia roles y habilita cuentas." />

      <DataTable
        table={table}
        label="Usuarios"
        columnClass={{ request: "hidden md:table-cell", status: "hidden md:table-cell" }}
        loading={loadingUsers}
        error={isError}
        onRetry={() => refetch()}
        toolbar={<SearchInput value={typed} onChange={setTyped} placeholder="Buscar por nombre o correo" />}
        empty={<EmptyState icon={UsersRound} title="No se encontró a nadie" text={search ? "Prueba con otro nombre o correo." : undefined} />}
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
        title={copy?.title(fullName(action!.account))}
        description={copy?.description}
        confirmLabel={copy?.confirmLabel}
      />
    </div>
  )
}

export default AdminUsersPage
