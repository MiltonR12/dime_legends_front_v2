import { Team } from "@/app/api/team/team.types"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import EscudoEquipo from "../torneo/EscudoEquipo"

type Props = {
  team: Team
}

const ESTADOS: Record<string, { texto: string; color: string }> = {
  inactive: { texto: "Inhabilitado", color: "text-aji-300" },
  pending: { texto: "Pago en revisión", color: "text-maiz-500" },
}

function CardTeam({ team }: Props) {
  const estado = ESTADOS[team.status] ?? { texto: "Confirmado", color: "text-noche-200" }
  const jugadores = team.players?.length ?? 0

  return (
    <Link to={`/equipo/${team._id}`} className="foco escalon group flex h-full items-center gap-4 bg-noche-800 p-4 transition-colors duration-150 hover:bg-noche-700">
      <EscudoEquipo nombre={team.name} imagen={team.image} className="h-16 w-16 text-3xl transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105" />
      <div className="min-w-0">
        <h3 className="truncate font-display text-2xl font-extrabold uppercase leading-tight">{team.name}</h3>
        <p className="truncate text-noche-200">
          {jugadores} {jugadores === 1 ? "jugador" : "jugadores"}
        </p>
        <p className={cn("text-sm font-semibold", estado.color)}>{estado.texto}</p>
      </div>
    </Link>
  )
}

export default CardTeam
