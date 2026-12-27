import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  approveOrganizerApi,
  deleteUserApi,
  listUsersApi,
  rejectOrganizerApi,
  updateUserRoleApi,
  updateUserStatusApi,
  type AccountRole,
  type UserFilters,
} from "@/app/api/user/userApi"
import { queryKeys } from "./queryKeys"

export function useUsers(page: number, filters: UserFilters, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.users.all, page, filters] as const,
    queryFn: () => listUsersApi(page, filters),
    placeholderData: keepPreviousData,
    enabled,
  })
}

function useRefreshUsers() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: queryKeys.users.all })
}

export function useSetUserRole() {
  const refresh = useRefreshUsers()
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: AccountRole }) => updateUserRoleApi(id, role),
    onSuccess: refresh,
  })
}

export function useSetUserStatus() {
  const refresh = useRefreshUsers()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: boolean }) => updateUserStatusApi(id, status),
    onSuccess: refresh,
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteUserApi(id),
    // Sus torneos cambian de dueño y su página desaparece: también cambian otras listas.
    onSuccess: () => qc.invalidateQueries(),
  })
}

export function useApproveOrganizer() {
  const refresh = useRefreshUsers()
  return useMutation({
    mutationFn: (id: string) => approveOrganizerApi(id),
    onSuccess: refresh,
  })
}

export function useRejectOrganizer() {
  const refresh = useRefreshUsers()
  return useMutation({
    mutationFn: (id: string) => rejectOrganizerApi(id),
    onSuccess: refresh,
  })
}
