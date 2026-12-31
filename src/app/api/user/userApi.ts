import axios from "@/lib/axios";
import type { ApiResponse } from "../response";

export type AccountRole = "User" | "Creator" | "Manager";

export type UserGroup = "all" | "pending" | "users" | "organizers" | "managers";

export type UserStatus = "all" | "enabled" | "disabled";

export type UserFilters = { search: string; group: UserGroup; status: UserStatus };

export type AccountUser = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: boolean;
  /** Torneos que creó. */
  tournaments?: number;
  role: { name: string } | null;
  page: {
    _id?: string;
    name?: string;
    review?: "pending" | "approved" | "rejected";
    status?: boolean;
  } | null;
};

export type UserPage = {
  items: AccountUser[];
  total: number;
  page: number;
  pages: number;
};

export const listUsersApi = async (
  page: number,
  { search, group, status }: UserFilters,
) => {
  const { data } = await axios.get<ApiResponse<UserPage>>("/user", {
    params: {
      page,
      limit: 10,
      search: search || undefined,
      group: group === "all" ? undefined : group,
      status: status === "all" ? undefined : status,
    },
  });
  return data.data;
};

export const updateUserRoleApi = async (
  id: string,
  role: AccountRole,
) => {
  const { data } = await axios.patch<ApiResponse<AccountUser>>(
    `/user/${id}/role`,
    { role },
  );
  return data.data;
};

export const updateUserStatusApi = async (id: string, status: boolean) => {
  await axios.patch<ApiResponse>(`/user/${id}/status`, { status });
};

export const deleteUserApi = async (id: string) => {
  await axios.delete<ApiResponse>(`/user/${id}`);
};

export const approveOrganizerApi = async (id: string) => {
  await axios.post<ApiResponse>(`/user/${id}/approve`);
};

export const rejectOrganizerApi = async (id: string) => {
  await axios.post<ApiResponse>(`/user/${id}/reject`);
};
