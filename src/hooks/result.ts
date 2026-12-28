import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createResultApi, getMyMatchesApi, getTournamentResultsApi, reviewResultApi } from "@/app/api/result/resultApi"
import { queryKeys } from "./queryKeys"

export function useMyMatches() {
  return useQuery({ queryKey: queryKeys.results.mine, queryFn: getMyMatchesApi })
}

export function useTournamentResults(tournamentId?: string) {
  return useQuery({
    queryKey: queryKeys.results.list(tournamentId ?? ""),
    queryFn: () => getTournamentResultsApi(tournamentId!),
    enabled: !!tournamentId,
  })
}

/** Un resultado confirmado mueve la llave y cambia lo que falta revisar. */
function useRefreshResults() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: queryKeys.results.all })
    qc.invalidateQueries({ queryKey: queryKeys.battles.all })
    qc.invalidateQueries({ queryKey: queryKeys.tournaments.summary })
  }
}

// Se vuelve a pedir también si falla: suele ser porque otra persona ya lo resolvió.
export function useCreateResult() {
  return useMutation({ mutationFn: createResultApi, onSettled: useRefreshResults() })
}

export function useReviewResult() {
  return useMutation({ mutationFn: reviewResultApi, onSettled: useRefreshResults() })
}
