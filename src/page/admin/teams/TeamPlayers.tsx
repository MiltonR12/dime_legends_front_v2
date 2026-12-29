import { UserRound } from "lucide-react"
import { isPlayerId, splitPlayerId } from "@/lib/mlbbId"

/** Los jugadores del equipo: con su nombre del juego, ID y servidor en Mobile Legends, con su nombre en los demás juegos. */
function TeamPlayers({ players, names }: { players: string[]; names?: Record<string, string> }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {players.map((player, index) => {
        const account = isPlayerId(player) ? splitPlayerId(player) : null
        return (
          <li key={`${index}-${player}`} className="flex items-center gap-3 rounded-md border border-admin-border bg-admin-bg px-3 py-2.5">
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-admin-row text-admin-muted">
              <UserRound className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-admin-text">{account ? (names?.[player] ?? `Jugador ${index + 1}`) : player}</p>
              {account && (
                <dl className="flex flex-wrap gap-x-3 text-[13px] text-admin-muted">
                  <div className="flex gap-1">
                    <dt>ID</dt>
                    <dd className="select-all tabular-nums text-admin-text">{account.id}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Servidor</dt>
                    <dd className="select-all tabular-nums text-admin-text">{account.server}</dd>
                  </div>
                </dl>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default TeamPlayers
