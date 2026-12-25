import type { ListTournament } from "@/app/api/tournament/tournament.types"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import {
  COLOR_ESTADO,
  ETIQUETA_ESTADO,
  cuposMaximos,
  estadoTorneo,
  focoPortada,
  inscripcionAbierta,
  partesFecha,
  portadaTorneo,
} from "@/lib/torneo"
import Inclinada from "../motion/Inclinada"
import Banderin from "../torneo/Banderin"
import Cupos from "../torneo/Cupos"

type Props = {
  torneo: ListTournament
}

/** Poster del torneo: arte completo, precio colgado del borde y pie que se rellena al apuntarla. */
function CardTorneo({ torneo }: Props) {
  const estado = estadoTorneo(torneo)
  const jugado = estado === "finalizado"
  const abierta = !jugado && inscripcionAbierta(torneo)
  const { dia, mes, hora } = partesFecha(torneo.dateStart)

  return (
    <Inclinada>
      <article className="group relative h-full [transform-style:preserve-3d]">
        {/* El recorte va en esta capa para que el banderin pueda sobresalir */}
        <div className="escalon escalon-lg relative flex h-full min-h-[33rem] flex-col justify-end bg-noche-800">
          <img
            src={portadaTorneo(torneo)}
            alt=""
            loading="lazy"
            style={{ objectPosition: focoPortada(torneo) }}
            className={cn(
              "absolute inset-x-0 top-0 h-[78%] w-full object-cover transition duration-700 ease-out group-hover:scale-110",
              jugado && "saturate-[0.6] group-hover:saturate-100",
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-noche-800 from-30% via-noche-800/75 via-50% to-transparent to-[88%]" />

          <span className={cn("escalon escalon-sm absolute right-5 top-5 flex items-center gap-2 px-3 py-2 text-sm font-bold", estado === "abierto" ? "bg-noche-950 text-sal" : COLOR_ESTADO[estado])}>
            {(abierta || estado === "hoy") && <span aria-hidden className={cn("h-2 w-2 animate-cargando lg:max-xl:hidden", estado === "abierto" ? "bg-maiz-500" : "bg-noche-950")} />}
            {ETIQUETA_ESTADO[estado]}
          </span>

          <div className="relative px-6 pb-8">
            <p className="flex items-end gap-3 font-marcador leading-[0.75] text-sal transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
              <span className="text-[7rem]">{dia}</span>
              <span className="flex flex-col gap-2.5">
                <span className="text-4xl leading-[0.75] text-maiz-500">{mes}</span>
                <span className="text-3xl leading-[0.75]">{hora}</span>
              </span>
            </p>

            <h3 className="titular mt-4 line-clamp-3 pb-[0.06em] pt-[0.16em] text-[clamp(2.25rem,3.1vw,2.75rem)] transition-colors duration-150 [overflow-wrap:anywhere] group-hover:text-maiz-500">
              {torneo.name}
            </h3>
            <p className="mt-2 text-lg text-noche-100">{torneo.game}</p>
            <Cupos equipos={torneo.teamsCount || 0} maximo={cuposMaximos(torneo)} className="mt-5" />
          </div>

          <div
            aria-hidden
            className={cn(
              "relleno relative flex items-center justify-between px-6 pb-5 pt-4 font-display text-2xl font-extrabold uppercase leading-none tracking-wide transition-colors duration-200",
              abierta ? "relleno-maiz bg-aji-500 text-noche-950" : "bg-noche-700 text-sal group-hover:text-noche-950",
            )}
          >
            <span className={cn("greca greca-sm relleno absolute inset-x-0 -top-3", abierta ? "relleno-maiz text-aji-500" : "text-noche-700")} />
            {abierta ? "Inscribirme" : "Ver torneo"}
            <ArrowRight className="h-7 w-7 transition-transform duration-200 group-hover:translate-x-1.5" />
          </div>

          <Link
            to={`/torneo/${torneo._id}`}
            aria-label={torneo.name}
            className="absolute inset-0 z-10 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[12px] focus-visible:outline-sal"
          />
        </div>

        <Banderin torneo={torneo} className="left-6" />
      </article>
    </Inclinada>
  )
}

export default CardTorneo
