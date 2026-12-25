import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  acceptInviteApi,
  cancelInviteApi,
  changeStaffRoleApi,
  createInviteApi,
  getMyInvitesApi,
  getStaffApi,
  leaveTournamentApi,
  previewInviteApi,
  rejectInviteApi,
  removeOrganizerApi,
  resendInviteApi,
  searchCreatorsApi,
} from "@/app/api/tournament/staffApi";
import type { PInvite } from "@/app/api/tournament/staff.types";
import { isSuperAdmin } from "@/lib/roles";
import type { StaffRole, TournamentRole } from "@/lib/tournamentRoles";
import { useAuth } from "./auth";
import { queryKeys } from "./queryKeys";
import { useMyTournaments } from "./tournament";

export function useTournamentStaff(id?: string) {
  return useQuery({
    queryKey: queryKeys.tournaments.staff(id ?? ""),
    queryFn: () => getStaffApi(id!),
    enabled: !!id,
  });
}

/** Qué puede hacer en el torneo quien inició sesión; null si no forma parte de él. */
export function useTournamentRole(id?: string) {
  const { user } = useAuth();
  const { data, isFetching, isError, refetch } = useMyTournaments(!!user && !!id);
  const mine = data?.find((item) => item._id === id);
  const role: TournamentRole | null = mine
    ? (mine.myRole ?? "owner")
    : isSuperAdmin(user)
      ? "owner"
      : null;
  // Un torneo recién creado o aceptado puede faltar hasta que termine de pedirse la lista.
  return { role, game: mine?.game, isLoading: !role && isFetching, isError: !role && isError, refetch };
}

export function useCreatorSearch(query: string) {
  const text = query.trim();
  return useQuery({
    queryKey: queryKeys.tournaments.creators(text),
    queryFn: () => searchCreatorsApi(text),
    enabled: text.length >= 2,
  });
}

export function useInvitePreview(token?: string) {
  return useQuery({
    queryKey: queryKeys.tournaments.invite(token ?? ""),
    queryFn: () => previewInviteApi(token!),
    enabled: !!token,
    retry: false,
  });
}

/** Invitaciones que esperan tu respuesta. */
export function useMyInvites() {
  return useQuery({
    queryKey: queryKeys.tournaments.myInvites,
    queryFn: getMyInvitesApi,
  });
}

const refreshStaff = (qc: ReturnType<typeof useQueryClient>, id: string) => {
  qc.invalidateQueries({ queryKey: queryKeys.tournaments.staff(id) });
  qc.invalidateQueries({ queryKey: queryKeys.tournaments.detail(id) });
};

export function useCreateInvite(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (invite: PInvite) => createInviteApi(id, invite),
    onSuccess: () => refreshStaff(qc, id),
  });
}

export function useResendInvite(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => resendInviteApi(id, inviteId),
    onSuccess: () => refreshStaff(qc, id),
  });
}

export function useCancelInvite(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => cancelInviteApi(id, inviteId),
    onSuccess: () => refreshStaff(qc, id),
  });
}

export function useChangeStaffRole(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: StaffRole }) =>
      changeStaffRoleApi(id, userId, role),
    onSuccess: () => refreshStaff(qc, id),
  });
}

export function useRemoveOrganizer(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => removeOrganizerApi(id, userId),
    onSuccess: () => refreshStaff(qc, id),
  });
}

export function useLeaveTournament() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => leaveTournamentApi(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.mine });
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.summary });
      // Ya no hay permiso para verlo: se marca viejo sin volver a pedirlo desde la página abierta.
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.detail(id), refetchType: "none" });
    },
  });
}

export function useAcceptInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => acceptInviteApi(token),
    // Se espera la lista: el panel decide con ella si puede abrir el torneo.
    onSuccess: async () => {
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.myInvites });
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.summary });
      await qc.invalidateQueries({ queryKey: queryKeys.tournaments.mine });
    },
  });
}

export function useRejectInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => rejectInviteApi(token),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.tournaments.myInvites }),
  });
}
