import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { cn } from "@/lib/utils"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"
import EscudoEquipo from "../torneo/EscudoEquipo"
import { CREADORES } from "./datos"

const SUAVE = [0.16, 1, 0.3, 1] as const

/** El equipo como una pantalla de seleccion de personaje. */
function Creadores() {
  const [elegido, setElegido] = useState(0)
  const creador = CREADORES[elegido]

  return (
    <section className="overflow-x-clip bg-noche-900 py-20 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <Titular lineas={["Conoce a los", "creadores"]} className="text-[clamp(4rem,9vw,7.5rem)]" />

        <div className="mt-10 grid items-center gap-10 lg:mt-14 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <Aparece desde="izquierda">
            <ul className="grid grid-cols-3 gap-2 sm:gap-3">
              {CREADORES.map((persona, i) => (
                <li key={persona.nombre}>
                  <button
                    type="button"
                    aria-pressed={i === elegido}
                    aria-label={`Ver a ${persona.nombre}`}
                    onClick={() => setElegido(i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setElegido(i)}
                    className={cn("foco escalon group block w-full p-1 transition-colors duration-150", i === elegido ? "bg-aji-500" : "bg-noche-700 hover:bg-noche-500")}
                  >
                    <EscudoEquipo
                      nombre={persona.nombre}
                      imagen={persona.imagen}
                      className={cn("aspect-square w-full text-5xl transition-[filter] duration-200 sm:text-7xl", i !== elegido && "brightness-75 saturate-50")}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </Aparece>

          <div className="relative grid items-center gap-6 sm:grid-cols-[minmax(0,280px)_1fr] lg:gap-10">
            <div className="relative mx-auto aspect-square w-64 sm:w-full">
              <motion.div aria-hidden className="chakana absolute inset-0 bg-aji-500" animate={{ rotate: elegido * 90 }} transition={{ duration: 0.6, ease: SUAVE }} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={elegido}
                  className="relative h-full p-[18%]"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.35, ease: SUAVE }}
                >
                  <EscudoEquipo nombre={creador.nombre} imagen={creador.imagen} className="h-full w-full text-[6rem]" />
                </motion.div>
              </AnimatePresence>
            </div>

            <div aria-live="polite" className="min-h-[21rem] sm:min-h-[23rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={elegido}
                  initial={{ opacity: 0, x: 48 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.4, ease: SUAVE }}
                >
                  <h3 className="titular text-[clamp(3.25rem,5.5vw,5.5rem)]">{creador.nombre}</h3>
                  <p className="mt-3 text-xl font-bold text-maiz-500">{creador.rol}</p>
                  <p className="mt-4 text-lg text-noche-100">{creador.texto}</p>
                  <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t-2 border-noche-700 pt-5">
                    <div>
                      <dt className="text-noche-200">Experiencia</dt>
                      <dd className="font-marcador text-4xl leading-none">{creador.experiencia}</dd>
                    </div>
                    <div>
                      <dt className="text-noche-200">Especialidad</dt>
                      <dd className="mt-1 text-lg font-bold">{creador.especialidad}</dd>
                    </div>
                  </dl>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Creadores
