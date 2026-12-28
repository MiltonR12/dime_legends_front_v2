import type { ReactNode } from "react"
import type { ResultScore, ResultTeam } from "@/app/api/result/result.types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type Props = {
  teamOne: ResultTeam | null
  teamTwo: ResultTeam | null
  score?: ResultScore | null
  winner?: string | null
}

function Row({ team, won, lost, children }: { team: ResultTeam | null; won: boolean; lost: boolean; children?: ReactNode }) {
  return (
    <div className={cn("flex items-center gap-2.5", lost && "text-admin-muted")}>
      <Avatar className="h-7 w-7 rounded">
        <AvatarImage src={team?.image || undefined} alt="" className="object-cover" />
        <AvatarFallback className="rounded text-[10px]">{team?.name.slice(0, 2).toUpperCase() ?? "?"}</AvatarFallback>
      </Avatar>
      <span className={cn("min-w-0 truncate text-sm", won ? "font-semibold" : "font-medium")}>{team?.name ?? "Por definir"}</span>
      {won && <span className="text-xs font-medium text-admin-success">Ganador</span>}
      {children}
    </div>
  )
}

/** Los dos equipos uno sobre otro, con su marcador alineado. */
function MatchTeams({ teamOne, teamTwo, score, winner }: Props) {
  const row = (team: ResultTeam | null, points?: number) => (
    <Row team={team} won={!!team && winner === team._id} lost={!!winner && winner !== team?._id}>
      {points !== undefined && <span className="ml-auto pl-2 text-base font-semibold tabular-nums">{points}</span>}
    </Row>
  )

  return (
    <div className="min-w-0 space-y-1.5 text-admin-text">
      {row(teamOne, score?.one)}
      {row(teamTwo, score?.two)}
    </div>
  )
}

export default MatchTeams
