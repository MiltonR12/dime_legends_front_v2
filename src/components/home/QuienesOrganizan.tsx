import { useMemo } from "react"
import { Link } from "react-router-dom"
import type { ListTournament } from "@/app/redux/tournament/tournament"
import { agruparOrganizadores, enlaceOrganizador, type Organizador } from "@/lib/organizadores"
import { portadaTorneo } from "@/lib/torneo"
import { cn } from "@/lib/utils"
import Aparece from "../motion/Aparece"
import Contador from "../motion/Contador"
import Titular from "../motion/Titular"
import EscudoEquipo from "../torneo/EscudoEquipo"

const MAXIMO = 6

/** Tabla de quienes ya publican sus torneos en la plataforma. */
function QuienesOrganizan({ torneos }: { torneos: ListTournament[] }) {
  const organizadores = useMemo(() => agruparOrganizadores(torneos).slice(0, MAXIMO), [torneos])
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
          {organizadores.map((organizador, i) => (
            <li key={organizador.nombre} className="border-t-2 border-noche-700">
              <Aparece desde="izquierda" retraso={i * 0.08}><Fila organizador={organizador} /></Aparece>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// Reposo y abanico de cada portada al pasar el cursor
const ABANICO = [
  "z-10 group-hover:-translate-x-14 group-hover:-rotate-12",
  "z-20 -rotate-3 group-hover:-translate-y-2 group-hover:rotate-0",
  "rotate-3 group-hover:translate-x-14 group-hover:rotate-12",
]

function Fila({ organizador }: { organizador: Organizador }) {
  const { nombre, avatar, torneos, juegos } = organizador
  const portadas = [...new Set(torneos.map(portadaTorneo))].slice(0, ABANICO.length)

  return (
    <Link
      to={enlaceOrganizador(nombre)}
      className="foco group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 px-2 py-6 transition-colors duration-200 hover:text-noche-950 focus-visible:text-noche-950 sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-[auto_1fr_260px_auto]"
    >
      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-aji-500 transition-transform duration-300 [transition-timing-function:steps(9)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
      <EscudoEquipo nombre={nombre} imagen={avatar} className="relative h-16 w-16 text-3xl transition-transform duration-200 group-hover:-rotate-6 sm:h-24 sm:w-24 sm:text-5xl" />
      <span className="relative min-w-0">
        <span className="titular block break-words text-[clamp(1.9rem,4.4vw,3.75rem)]">{nombre}</span>
        <span className="mt-2 block text-noche-200 transition-colors duration-200 group-hover:text-noche-950 group-focus-visible:text-noche-950 sm:text-lg">{juegos.join(", ")}</span>
      </span>
      <span aria-hidden className="relative hidden h-28 items-center justify-center lg:flex">
        {portadas.map((portada, i) => (
          <img
            key={portada}
            src={portada}
            alt=""
            loading="lazy"
            className={cn("escalon escalon-sm absolute h-28 w-24 object-cover transition-transform duration-300 ease-out", ABANICO[i])}
          />
        ))}
      </span>
      <span className="relative text-right">
        <Contador valor={torneos.length} className="block font-marcador text-6xl leading-[0.8] text-maiz-500 transition-colors duration-200 group-hover:text-noche-950 group-focus-visible:text-noche-950 sm:text-8xl" />
        <span className="block text-sm sm:text-base">{torneos.length === 1 ? "torneo" : "torneos"}</span>
      </span>
    </Link>
  )
}

export default QuienesOrganizan
