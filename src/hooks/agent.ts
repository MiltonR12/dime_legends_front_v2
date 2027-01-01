import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  acceptRequestApi,
  applyApi,
  assignAgentApi,
  createMixedTeamApi,
  declineRequestApi,
  getBoardApi,
  getCaptainViewApi,
  getNoticesApi,
  getOrganizerViewApi,
  markNoticesSeenApi,
  inviteApi,
  saveCardApi,
  saveTeamSearchApi,
  withdrawCardApi,
} from "@/app/api/agent/agentApi"
import { CustomToast } from "@/lib/handleToast"
import { queryKeys } from "./queryKeys"

/** Tablero del torneo: cuántos buscan equipo, los posts y, con sesión, tu ficha. */
export function useAgentBoard(tournamentId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.agents.board(tournamentId ?? ""),
    queryFn: () => getBoardApi(tournamentId!),
    enabled: !!tournamentId && enabled,
  })
}

export function useCaptainView(tournamentId?: string, teamId?: string) {
  return useQuery({
    queryKey: queryKeys.agents.captain(tournamentId ?? "", teamId ?? ""),
    queryFn: () => getCaptainViewApi(tournamentId!, teamId!),
    enabled: !!tournamentId && !!teamId,
  })
}

export function useOrganizerAgents(tournamentId?: string) {
  return useQuery({
    queryKey: queryKeys.agents.organizer(tournamentId ?? ""),
    queryFn: () => getOrganizerViewApi(tournamentId!),
    enabled: !!tournamentId,
  })
}

/** Cualquier cambio mueve las listas de todos: se recargan juntas. También los equipos. */
function useAgentMutation<T, R>(fn: (value: T) => Promise<R>, avisar = false) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      if (avisar && typeof result === "string") CustomToast.success(result)
      qc.invalidateQueries({ queryKey: queryKeys.agents.all })
      qc.invalidateQueries({ queryKey: queryKeys.teams.all })
    },
  })
}

export const useSaveCard = () => useAgentMutation(saveCardApi, true)
export const useWithdrawCard = () => useAgentMutation(withdrawCardApi, true)
export const useApply = () => useAgentMutation(applyApi)
export const useSaveTeamSearch = () => useAgentMutation(saveTeamSearchApi, true)
export const useInvite = () => useAgentMutation(inviteApi)
export const useAcceptRequest = () => useAgentMutation(acceptRequestApi, true)
export const useDeclineRequest = () => useAgentMutation(declineRequestApi, true)
export const useCreateMixedTeam = () => useAgentMutation(createMixedTeamApi)
export const useAssignAgent = () => useAgentMutation(assignAgentApi, true)

/** La campanita: se revisa cada minuto mientras la página está abierta. */
export function useNotices(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.agents.notices,
    queryFn: getNoticesApi,
    enabled,
    refetchInterval: 60_000,
  })
}

export function useMarkNoticesSeen() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: markNoticesSeenApi,
    onSuccess: () => qc.setQueryData(queryKeys.agents.notices, []),
  })
}
