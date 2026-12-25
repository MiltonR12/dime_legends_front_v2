import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { COLOR_ESTADO, ETIQUETA_ESTADO, estadoTorneo, focoPortada, partesFecha, portadaTorneo, type TorneoBase } from "@/lib/torneo"
import { cn } from "@/lib/utils"

/** Torneo en una linea: fecha, nombre y estado. Para los historiales de equipos y organizadores. */
function FilaTorneo({ torneo }: { torneo: TorneoBase & { _id: string; name: string } }) {
  const { dia, mes } = partesFecha(torneo.dateStart)
  const estado = estadoTorneo(torneo)
  // Estas listas no traen los cupos: solo se puede afirmar la fase
  const etiqueta = estado === "abierto" ? "En inscripción" : ETIQUETA_ESTADO[estado]

  return (
    <Link
      to={`/torneo/${torneo._id}`}
      className="foco escalon group grid grid-cols-[auto_1fr_auto] items-center gap-4 bg-noche-900 pr-5 transition-colors duration-150 hover:bg-noche-800 sm:gap-6"
    >
      <img src={portadaTorneo(torneo)} alt="" loading="lazy" style={{ objectPosition: focoPortada(torneo) }} className="h-28 w-20 object-cover sm:w-36" />
      <span className="min-w-0 py-3">
        <span className="titular line-clamp-2 text-2xl transition-colors duration-150 group-hover:text-maiz-500 sm:text-3xl">{torneo.name}</span>
        <span className="mt-1 block text-noche-200">{torneo.game}</span>
        <span className={cn("mt-2 inline-block px-2 py-0.5 text-sm font-bold", COLOR_ESTADO[estado])}>{etiqueta}</span>
      </span>
      <span className="flex items-center gap-4">
        <span className="text-right font-marcador text-4xl leading-[0.8]">
          {dia}
          <span className="mt-1.5 block text-xl leading-none text-maiz-500">{mes}</span>
        </span>
        <ArrowRight aria-hidden className="h-6 w-6 text-noche-300 transition-transform duration-200 group-hover:translate-x-1 max-sm:hidden" />
      </span>
    </Link>
  )
}

export default FilaTorneo
