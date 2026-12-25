import { Link } from "react-router-dom"
import type { OrganizerSummary } from "@/app/api/page/pageApi"
import { useOrganizers } from "@/hooks/page"
import Aparece from "../motion/Aparece"
import Contador from "../motion/Contador"
import Titular from "../motion/Titular"
import EscudoEquipo from "../torneo/EscudoEquipo"

const MAXIMO = 6

/** Tabla de quienes ya publican sus torneos en la plataforma. */
function QuienesOrganizan() {
  const { data: organizadores = [] } = useOrganizers()
  if (!organizadores.length) return null

  return (
    <section className="bg-noche-900 py-20 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <Titular lineas={["Quién arma", "los torneos"]} className="text-[clamp(4rem,9vw,7.5rem)]" />
          <Aparece className="max-w-sm">
            <p className="text-lg text-noche-100">Personas de la comunidad que publican sus ligas aquí. Entra a ver qué tienen en juego.</p>
          </Aparece>
        </div>

        <ul className="mt-12 border-b-2 border-noche-700">
          {organizadores.slice(0, MAXIMO).map((organizador, i) => (
            <li key={organizador._id} className="border-t-2 border-noche-700">
              <Aparece desde="izquierda" retraso={i * 0.08}><Fila organizador={organizador} /></Aparece>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Fila({ organizador }: { organizador: OrganizerSummary }) {
  const { _id, name, description, image, banner, tournaments } = organizador

  return (
    <Link
      to={`/organizador/${_id}`}
      className="foco group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 px-2 py-6 transition-colors duration-200 hover:text-noche-950 focus-visible:text-noche-950 sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-[auto_1fr_auto_auto]"
    >
      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-aji-500 transition-transform duration-300 [transition-timing-function:steps(9)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
      <EscudoEquipo nombre={name} imagen={image} className="relative h-16 w-16 text-3xl transition-transform duration-200 group-hover:-rotate-6 sm:h-24 sm:w-24 sm:text-5xl" />
      <span className="relative min-w-0">
        <span className="titular block break-words text-[clamp(1.9rem,4.4vw,3.75rem)]">{name}</span>
        <span className="mt-2 line-clamp-2 max-w-xl text-noche-200 transition-colors duration-200 group-hover:text-noche-950 group-focus-visible:text-noche-950 sm:text-lg">
          {description?.trim() || "Organiza torneos en Dime Legends"}
        </span>
      </span>
      <span aria-hidden className="relative hidden lg:block">
        {banner && (
          <img src={banner} alt="" loading="lazy" className="escalon escalon-sm h-28 w-56 object-cover transition-transform duration-300 ease-out group-hover:-rotate-2 group-hover:scale-105" />
        )}
      </span>
      <span className="relative text-right">
        <Contador valor={tournaments} className="block font-marcador text-6xl leading-[0.8] text-maiz-500 transition-colors duration-200 group-hover:text-noche-950 group-focus-visible:text-noche-950 sm:text-8xl" />
        <span className="block text-sm sm:text-base">{tournaments === 1 ? "torneo" : "torneos"}</span>
      </span>
    </Link>
  )
}

export default QuienesOrganizan
