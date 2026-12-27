import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  approveOrganizerApi,
  listUsersApi,
  rejectOrganizerApi,
  updateUserRoleApi,
  updateUserStatusApi,
  type AccountRole,
  type UserGroup,
} from "@/app/api/user/userApi"
import { queryKeys } from "./queryKeys"

export function useUsers(page: number, search: string, group: UserGroup, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.users.all, page, search, group] as const,
    queryFn: () => listUsersApi(page, search, group),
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
