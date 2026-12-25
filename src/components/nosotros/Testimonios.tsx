import { useState } from "react"
import { Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import Titular from "../motion/Titular"
import EscudoEquipo from "../torneo/EscudoEquipo"
import { TESTIMONIOS } from "./datos"

const COLORES = ["bg-noche-800 text-sal", "bg-aji-500 text-noche-950", "bg-noche-800 text-sal", "bg-maiz-500 text-noche-950", "bg-noche-800 text-sal"]

/** Mensajes que pasan como en un chat. Con movimiento reducido se recorren a mano. */
function Testimonios() {
  const [pausado, setPausado] = useState(false)

  return (
    <section className="overflow-hidden pb-28 pt-20 lg:pb-36 lg:pt-28">
      <div className="mx-auto flex max-w-[1320px] items-end justify-between gap-6 px-4 sm:px-6">
        <Titular lineas={["Lo que dicen", "los gamers"]} className="text-[clamp(4rem,9vw,7.5rem)]" />
        <button
          type="button"
          onClick={() => setPausado((p) => !p)}
          aria-label={pausado ? "Reanudar los mensajes" : "Pausar los mensajes"}
          className="foco escalon escalon-sm mb-2 flex h-12 w-12 shrink-0 items-center justify-center bg-noche-800 transition-colors duration-150 hover:bg-maiz-500 hover:text-noche-950 motion-reduce:hidden"
        >
          {pausado ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
        </button>
      </div>

      <div className="sin-barra mt-12 motion-reduce:overflow-x-auto">
        <div className={cn("flex w-max animate-cinta hover:[animation-play-state:paused]", pausado && "[animation-play-state:paused]")}>
          {[0, 1].map((mitad) => (
            <ul key={mitad} aria-hidden={mitad === 1} className="flex shrink-0 items-start">
              {TESTIMONIOS.map(({ nombre, rol, juego, texto }, i) => (
                <li key={nombre} className={cn("mr-5 w-[min(82vw,430px)]", i % 2 === 1 && "mt-12")}>
                  <figure>
                    <blockquote className={cn("escalon p-7 text-xl font-medium leading-snug", COLORES[i])}>{texto}</blockquote>
                    <figcaption className="mt-4 flex items-center gap-3 pl-4">
                      <EscudoEquipo nombre={nombre} className="h-12 w-12 bg-noche-800 text-2xl" />
                      <span>
                        <span className="block font-bold">{nombre}</span>
                        <span className="block text-noche-200">{rol}, {juego}</span>
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonios
