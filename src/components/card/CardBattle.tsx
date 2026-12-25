import type { Team } from "@/app/api/team/team.types"
import { cn } from "@/lib/utils"
import { partesFecha } from "@/lib/torneo"
import EscudoEquipo from "../torneo/EscudoEquipo"

type Props = {
  teamA: Team | null
  teamB: Team | null
  date: string
  group?: string
  winner?: string | null
}

function CardBattle({ teamA, teamB, date, group, winner = null }: Props) {
  const { dia, mes, hora } = partesFecha(date)

  return (
    <article className="escalon grid grid-cols-[1fr_auto_1fr] items-stretch bg-noche-800">
      <Lado equipo={teamA} ganador={winner} />
      <div className="flex min-w-[84px] flex-col items-center justify-center bg-noche-950 px-3 py-4 text-center sm:min-w-[132px]">
        <span className="font-marcador text-4xl leading-none text-aji-500 sm:text-5xl">VS</span>
        <span className="mt-2 text-sm font-semibold text-noche-100 sm:text-base">{dia} {mes}, {hora}</span>
        {group && <span className="text-sm text-noche-300">Grupo {group}</span>}
      </div>
      <Lado equipo={teamB} ganador={winner} derecha />
    </article>
  )
}

function Lado({ equipo, ganador, derecha }: { equipo: Team | null; ganador: string | null; derecha?: boolean }) {
  const gano = Boolean(equipo && ganador === equipo._id)
  const perdio = Boolean(equipo && ganador && !gano)

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col items-center gap-3 p-4 text-center sm:p-5",
        derecha ? "sm:flex-row-reverse sm:text-right" : "sm:flex-row sm:text-left",
        gano && "bg-maiz-500 text-noche-950",
      )}
    >
      <EscudoEquipo nombre={equipo?.name} imagen={equipo?.image} className={cn("h-14 w-14 text-2xl", perdio && "opacity-60")} />
      <div className="min-w-0 max-w-full">
        <h4 className={cn("line-clamp-2 font-display text-xl font-extrabold uppercase leading-none sm:text-2xl", perdio && "text-noche-300")}>
          {equipo?.name ?? "Por definir"}
        </h4>
        {gano && <p className="mt-1 text-sm font-bold">Ganador</p>}
      </div>
    </div>
  )
}

export default CardBattle
