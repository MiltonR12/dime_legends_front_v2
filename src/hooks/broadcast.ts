import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { deleteGameApi, assignPlayerApi, getGamesApi, getHistoryApi, saveGameApi } from "@/app/api/broadcast/broadcastApi"
import type { PSaveGame } from "@/app/api/broadcast/games.types"
import {
  createDesignApi,
  deleteDesignApi,
  getDesignsApi,
  getPendingDesignsApi,
  publishDesignApi,
  reviewDesignApi,
  updateDesignApi,
  withdrawDesignApi,
  type PDesign,
} from "@/app/api/design/designApi"
import type { DeskState } from "@/broadcast/types"
import { queryKeys } from "./queryKeys"

export function useGames(tournamentId: string) {
  return useQuery({
    queryKey: queryKeys.broadcast.games(tournamentId),
    queryFn: () => getGamesApi(tournamentId),
    enabled: !!tournamentId,
  })
}

export function useGameHistory(tournamentId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.broadcast.history(tournamentId),
    queryFn: () => getHistoryApi(tournamentId),
    enabled: enabled && !!tournamentId,
  })
}

/** Cambios en el registro. La mesa que devuelve el servidor pasa por `onDesk`. */
export function useGameActions(tournamentId: string, onDesk: (state: DeskState) => void) {
  const qc = useQueryClient()
  const onSuccess = (state: DeskState) => {
    onDesk(state)
    return qc.invalidateQueries({ queryKey: ["broadcast", tournamentId] })
  }
  return {
    save: useMutation({ mutationFn: (payload: PSaveGame) => saveGameApi(tournamentId, payload), onSuccess }),
    remove: useMutation({ mutationFn: (gameId: string) => deleteGameApi(tournamentId, gameId), onSuccess }),
    assign: useMutation({
      mutationFn: (payload: { teamId: string; name: string; player: string | null }) => assignPlayerApi(tournamentId, payload),
      onSuccess,
    }),
  }
}

export function useDesigns() {
  return useQuery({ queryKey: queryKeys.designs.list, queryFn: getDesignsApi })
}

export function usePendingDesigns(enabled: boolean) {
  return useQuery({ queryKey: queryKeys.designs.pending, queryFn: getPendingDesignsApi, enabled })
}

export function useDesignActions() {
  const qc = useQueryClient()
  // También si falla: puede haber cambiado en otra parte.
  const onSettled = () => qc.invalidateQueries({ queryKey: queryKeys.designs.all })
  return {
    save: useMutation({
      mutationFn: ({ id, ...payload }: PDesign & { id?: string }) => (id ? updateDesignApi(id, payload) : createDesignApi(payload)),
      onSettled,
    }),
    publish: useMutation({ mutationFn: publishDesignApi, onSettled }),
    withdraw: useMutation({ mutationFn: withdrawDesignApi, onSettled }),
    remove: useMutation({ mutationFn: deleteDesignApi, onSettled }),
    review: useMutation({
      mutationFn: ({ id, ...payload }: { id: string; approve: boolean; reason?: string; updatedAt: string }) => reviewDesignApi(id, payload),
      onSettled,
    }),
  }
}
