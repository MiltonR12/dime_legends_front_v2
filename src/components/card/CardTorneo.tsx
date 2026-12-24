import type { ListTournament } from "@/app/redux/tournament/tournament"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import {
  COLOR_ESTADO,
  ETIQUETA_ESTADO,
  cuposMaximos,
  estadoTorneo,
  inscripcionAbierta,
  partesFecha,
  portadaTorneo,
  textoInscripcion,
} from "@/lib/torneo"
import Inclinada from "../motion/Inclinada"
import Cupos from "../torneo/Cupos"

type Props = {
  torneo: ListTournament
}

function CardTorneo({ torneo }: Props) {
  const estado = estadoTorneo(torneo)
  const jugado = estado === "finalizado"
  const { dia, mes, hora } = partesFecha(torneo.dateStart)

  return (
    <Inclinada>
      <article className="escalon group relative flex h-full flex-col bg-noche-800">
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={portadaTorneo(torneo)}
            alt=""
            loading="lazy"
            className={cn(
              "h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110",
              jugado && "saturate-50",
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-noche-800 via-noche-800/10 to-transparent" />
          <span className={cn("absolute right-4 top-4 px-3 py-1.5 text-sm font-bold", COLOR_ESTADO[estado])}>
            {ETIQUETA_ESTADO[estado]}
          </span>
          <p className="absolute bottom-3 left-5 flex items-end gap-2 font-marcador leading-[0.75] text-sal">
            <span className="text-7xl">{dia}</span>
            <span className="text-3xl leading-none text-maiz-500">{mes}</span>
          </p>
        </div>

        <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
          <h3 className="titular text-[2rem] transition-colors duration-150 group-hover:text-maiz-500">
            <Link
              to={`/torneo/${torneo._id}`}
              className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:-outline-offset-8 focus-visible:after:outline-sal"
            >
              {torneo.name}
            </Link>
          </h3>
          <p className="mt-2 text-noche-200">{torneo.game}, {hora}</p>

          <Cupos equipos={torneo.teamsCount || 0} maximo={cuposMaximos(torneo)} className="mt-5" />

          <div className="mt-auto flex items-end justify-between gap-3 pt-5">
            <p>
              <span className="block text-sm text-noche-200">Inscripción</span>
              <span className="text-lg font-bold">{textoInscripcion(torneo)}</span>
            </p>
            <span
              aria-hidden
              className={cn(
                "btn escalon !min-h-11 !px-4 !py-2 group-hover:[background-size:100%_100%]",
                !jugado && inscripcionAbierta(torneo) ? "btn-aji" : "btn-borde group-hover:!text-noche-950",
              )}
            >
              {!jugado && inscripcionAbierta(torneo) ? "Inscribirme" : "Ver torneo"}
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </article>
    </Inclinada>
  )
}

export default CardTorneo
