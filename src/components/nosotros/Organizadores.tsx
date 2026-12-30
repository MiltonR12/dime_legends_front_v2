import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import { useOrganizers } from "@/hooks/page"
import { cn } from "@/lib/utils"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"
import EscudoEquipo from "../torneo/EscudoEquipo"

const SUAVE = [0.16, 1, 0.3, 1] as const

/** Los organizadores aprobados en la plataforma, como una pantalla de seleccion de personaje. */
function Organizadores() {
  const { data } = useOrganizers()
  // Primero quienes ya tienen torneos publicados.
  const organizadores = useMemo(() => [...(data ?? [])].sort((a, b) => b.tournaments - a.tournaments), [data])
  const [elegido, setElegido] = useState(0)
  const actual = organizadores[elegido] ?? organizadores[0]
  if (!actual) return null

  return (
    <section className="overflow-x-clip bg-noche-900 py-20 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <Titular lineas={["Conoce a los", "organizadores"]} className="text-[clamp(3.25rem,9vw,7.5rem)]" />

        <div className="mt-10 grid items-center gap-10 lg:mt-14 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <Aparece desde="izquierda">
            <ul className={cn("grid gap-2 sm:gap-3", organizadores.length < 3 ? "grid-cols-2" : "grid-cols-3")}>
              {organizadores.map((persona, i) => (
                <li key={persona._id}>
                  <button
                    type="button"
                    aria-pressed={i === elegido}
                    aria-label={`Ver a ${persona.name.trim()}`}
                    onClick={() => setElegido(i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setElegido(i)}
                    className={cn("foco escalon group block w-full p-1 transition-colors duration-150", i === elegido ? "bg-aji-500" : "bg-noche-700 hover:bg-noche-500")}
                  >
                    <EscudoEquipo
                      nombre={persona.name}
                      imagen={persona.image}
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
                  <EscudoEquipo nombre={actual.name} imagen={actual.image} className="h-full w-full text-[6rem]" />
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
                  <h3 className="titular break-words text-[clamp(2.75rem,4.5vw,4.5rem)]">{actual.name}</h3>
                  <p className="mt-4 line-clamp-5 text-lg text-noche-100">{actual.description?.trim() || "Organiza torneos en Dime Legends"}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5 border-t-2 border-noche-700 pt-5">
                    {actual.tournaments > 0 && (
                      <p>
                        <span className="block font-marcador text-4xl leading-none text-maiz-500">{actual.tournaments}</span>
                        <span className="text-noche-200">{actual.tournaments === 1 ? "torneo" : "torneos"}</span>
                      </p>
                    )}
                    <Link to={`/organizador/${actual._id}`} className="btn btn-aji escalon">Ver su página</Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Organizadores
