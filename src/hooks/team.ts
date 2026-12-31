import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { ImportTeam, OwnedTeam } from "@/app/api/team/team.types"
import {
  commitImportApi,
  createOwnedTeamApi,
  createTeamApi,
  deleteOwnedTeamApi,
  deleteTeamApi,
  findPlayerApi,
  getJoinLinkApi,
  getMyTeamsApi,
  getPublicTeamApi,
  getTeamByTournamentApi,
  inscribeTeamApi,
  joinTeamApi,
  previewJoinApi,
  previewImportApi,
  removeMemberApi,
  updateStatusTeamApi,
  updateTeamApi,
} from "@/app/api/team/teamApi"
import type { PCreateOwnedTeam, PCreateTeam, PInscribeTeam, PUpdateStatusTeam, PUpdateTeam } from "@/app/api/team/team"
import { queryKeys } from "./queryKeys"

export function useTeamsByTournament(tournamentId?: string) {
  return useQuery({
    queryKey: queryKeys.teams.list(tournamentId ?? ""),
    queryFn: () => getTeamByTournamentApi(tournamentId!),
    enabled: !!tournamentId,
  })
}

export function usePublicTeam(id?: string) {
  return useQuery({
    queryKey: queryKeys.teams.public(id ?? ""),
    queryFn: () => getPublicTeamApi(id!),
    enabled: !!id,
  })
}

export function useMyTeams(enabled = true) {
  return useQuery({
    queryKey: queryKeys.teams.mine,
    queryFn: getMyTeamsApi,
    enabled,
  })
}

/** Nombre del juego de un ID, para confirmarlo mientras se escribe. */
export function usePlayerName(player: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.players.name(player),
    queryFn: () => findPlayerApi(player),
    enabled,
    retry: false,
    staleTime: (query) => (query.state.data?.status === "unknown" ? 0 : 10 * 60 * 1000),
    refetchOnWindowFocus: false,
  })
}

export function useJoinLink() {
  return useMutation({ mutationFn: getJoinLinkApi })
}

export function useJoinPreview(code?: string) {
  return useQuery({
    queryKey: queryKeys.teams.join(code ?? ""),
    queryFn: () => previewJoinApi(code!),
    enabled: !!code,
    retry: false,
  })
}

/** Entrar o salir de un equipo cambia también los versus que se ven. */
function useRefreshMembership() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: queryKeys.teams.all })
    qc.invalidateQueries({ queryKey: queryKeys.results.all })
  }
}

export function useJoinTeam() {
  return useMutation({ mutationFn: joinTeamApi, onSuccess: useRefreshMembership() })
}

export function useRemoveMember() {
  return useMutation({ mutationFn: removeMemberApi, onSuccess: useRefreshMembership() })
}

export function useCreateOwnedTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PCreateOwnedTeam) => createOwnedTeamApi(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teams.mine }),
  })
}

export function useCreateTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PCreateTeam) => createTeamApi(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teams.all }),
  })
}

export function useInscribeTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PInscribeTeam) => inscribeTeamApi(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teams.all }),
  })
}

export function useUpdateTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PUpdateTeam) => updateTeamApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.teams.all })
      qc.invalidateQueries({ queryKey: queryKeys.battles.all })
    },
  })
}

export function useUpdateTeamStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PUpdateStatusTeam) => updateStatusTeamApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.teams.all })
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.summary })
    },
  })
}

export function usePreviewImport() {
  return useMutation({
    mutationFn: (data: { tournament: string; sheet: string }) => previewImportApi(data),
  })
}

export function useCommitImport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { tournament: string; teams: ImportTeam[] }) => commitImportApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.teams.all })
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.all })
    },
  })
}

export function useDeleteOwnedTeam() {
  const qc = useQueryClient()
  const refresh = useRefreshMembership()
  return useMutation({
    mutationFn: deleteOwnedTeamApi,
    onSuccess: (_, id) => {
      qc.setQueryData<OwnedTeam[]>(queryKeys.teams.mine, (teams) => teams?.filter((team) => team._id !== id))
      refresh()
    },
  })
}

export function useDeleteTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { id: string; tournament: string }) => deleteTeamApi(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.teams.all })
      qc.invalidateQueries({ queryKey: queryKeys.battles.all })
      qc.invalidateQueries({ queryKey: queryKeys.tournaments.summary })
    },
  })
}
