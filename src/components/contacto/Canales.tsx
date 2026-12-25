import { ArrowUpRight } from "lucide-react"
import { COMUNIDAD } from "@/lib/comunidad"
import Aparece from "../motion/Aparece"

/** Las redes en filas de ancho completo; el relleno avanza a saltos al apuntarlas. */
function Canales() {
  return (
    <section aria-label="Canales de la comunidad" className="overflow-x-clip pt-6">
      <ul>
        {COMUNIDAD.map(({ nombre, texto, url, Icono }, i) => (
          <li key={nombre} className="border-b-2 border-noche-800">
            <Aparece desde="izquierda" retraso={i * 0.1}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="foco group relative block transition-colors duration-200 hover:text-noche-950 focus-visible:text-noche-950"
              >
                <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-aji-500 transition-transform duration-300 [transition-timing-function:steps(9)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                <span className="relative mx-auto flex max-w-[1320px] items-center gap-5 px-4 py-6 sm:gap-9 sm:px-6 lg:py-8">
                  <Icono aria-hidden className="h-11 w-11 shrink-0 text-aji-500 transition duration-200 group-hover:-rotate-12 group-hover:scale-110 group-hover:text-noche-950 group-focus-visible:text-noche-950 sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
                  <span className="min-w-0 flex-1 lg:flex lg:items-center lg:justify-between lg:gap-8">
                    <span className="titular block text-[clamp(3.25rem,9vw,7.5rem)] transition-transform duration-300 ease-out group-hover:translate-x-2">{nombre}</span>
                    <span className="mt-1 block text-lg text-noche-200 transition-colors duration-200 group-hover:text-noche-950 group-focus-visible:text-noche-950 lg:mt-0 lg:text-xl">{texto}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 lg:h-12 lg:w-12" />
                </span>
              </a>
            </Aparece>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Canales
