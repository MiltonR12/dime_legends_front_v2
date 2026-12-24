import { useState } from "react"
import { cn } from "@/lib/utils"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"
import { VALORES } from "./datos"

/** Cuatro paneles que se reparten el ancho: el elegido crece y muestra su texto. */
function Valores() {
  const [abierto, setAbierto] = useState(0)

  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <Titular lineas={["Lo que nos", "define"]} className="text-[clamp(4rem,9vw,7.5rem)]" />

        <Aparece className="mt-10 flex flex-col gap-2 lg:mt-14 lg:h-[600px] lg:flex-row">
          {VALORES.map(({ titulo, texto, imagen, foco }, i) => {
            const activo = i === abierto
            return (
              <button
                key={titulo}
                type="button"
                aria-expanded={activo}
                onClick={() => setAbierto(i)}
                onFocus={() => setAbierto(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setAbierto(i)}
                className={cn(
                  "foco escalon group relative min-w-0 overflow-hidden text-left transition-[flex-grow,height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:h-full lg:basis-0",
                  activo ? "h-80 lg:grow-[5]" : "h-20 lg:grow",
                )}
              >
                <img
                  src={imagen}
                  alt=""
                  loading="lazy"
                  style={{ objectPosition: foco }}
                  className={cn("absolute inset-0 h-full w-full object-cover transition-[filter] duration-500", !activo && "brightness-50 saturate-50")}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-noche-950 via-noche-950/20 to-transparent" />

                {/* Cerrado: nombre en vertical en escritorio, en horizontal en movil */}
                <span
                  aria-hidden
                  className={cn(
                    "titular absolute bottom-0 left-0 flex h-full items-center px-5 text-3xl transition-opacity duration-200 lg:h-auto lg:rotate-180 lg:self-end lg:px-0 lg:py-8 lg:pl-0 lg:text-4xl lg:[writing-mode:vertical-rl] lg:left-1/2 lg:-translate-x-1/2",
                    activo ? "opacity-0" : "opacity-100 delay-200",
                  )}
                >
                  {titulo}
                </span>

                <span className={cn("absolute inset-x-0 bottom-0 p-6 transition-opacity duration-200 lg:w-[620px] lg:p-9", activo ? "opacity-100 delay-200" : "opacity-0")}>
                  <span className="titular block text-5xl text-maiz-500 lg:text-7xl">{titulo}</span>
                  <span className="mt-3 block max-w-[30rem] text-lg text-sal lg:text-xl">{texto}</span>
                </span>
              </button>
            )
          })}
        </Aparece>
      </div>
    </section>
  )
}

export default Valores
