import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import trofeo from "@/assets/imgs/arte/trofeo.webp"

const SEMIS = [
  ["Illimani", "Cóndores"],
  ["Pumas", "Salar"],
]

type Estado = { semis: [number | null, number | null]; final: number | null }

const VACIA: Estado = { semis: [null, null], final: null }

// Lo que se ve si nadie la toca
const GUION: { espera: number; estado: Estado }[] = [
  { espera: 900, estado: { semis: [0, null], final: null } },
  { espera: 900, estado: { semis: [0, 1], final: null } },
  { espera: 1100, estado: { semis: [0, 1], final: 0 } },
  { espera: 3600, estado: VACIA },
]

/** Llave de muestra: avanza sola hasta que alguien elige un ganador. */
function LlaveDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { amount: 0.4 })
  const quieto = useReducedMotion()
  const [estado, setEstado] = useState<Estado>(VACIA)
  const [tocada, setTocada] = useState(false)

  useEffect(() => {
    if (!visible || tocada || quieto) return
    let paso = 0
    let id: ReturnType<typeof setTimeout>
    const seguir = () => {
      id = setTimeout(() => {
        setEstado(GUION[paso].estado)
        paso = (paso + 1) % GUION.length
        seguir()
      }, GUION[paso].espera)
    }
    seguir()
    return () => clearTimeout(id)
  }, [visible, tocada, quieto])

  const ganarSemi = (semi: 0 | 1, equipo: number) => {
    setTocada(true)
    setEstado((previo) => {
      const semis: Estado["semis"] = [...previo.semis]
      semis[semi] = equipo
      return { semis, final: null }
    })
  }

  const finalistas = estado.semis.map((ganador, i) => (ganador === null ? null : SEMIS[i][ganador]))
  const campeon = estado.final === null ? null : finalistas[estado.final]

  return (
    <div ref={ref} className="escalon escalon-lg bg-noche-950 p-5 sm:p-8">
      <p className="text-noche-200">Pruébala: toca un equipo para hacerlo avanzar.</p>
      <div className="relative mt-4 h-[360px]">
        {SEMIS.map((equipos, semi) => (
          <div key={semi} className={cn("absolute left-0 w-[41%] -translate-y-1/2", semi ? "top-[78%]" : "top-[22%]")}>
            {equipos.map((equipo, i) => (
              <Casilla
                key={equipo}
                nombre={equipo}
                gano={estado.semis[semi] === i}
                perdio={estado.semis[semi] !== null && estado.semis[semi] !== i}
                onClick={() => ganarSemi(semi as 0 | 1, i)}
              />
            ))}
          </div>
        ))}

        <Tramo activo={estado.semis[0] !== null} className="left-[41%] top-[22%] h-1 w-[7%] origin-left" eje="x" />
        <Tramo activo={estado.semis[0] !== null} className="left-[48%] top-[22%] h-[28%] w-1 origin-top" eje="y" retraso={0.12} />
        <Tramo activo={estado.semis[1] !== null} className="left-[41%] top-[78%] h-1 w-[calc(7%+4px)] origin-left" eje="x" />
        <Tramo activo={estado.semis[1] !== null} className="left-[48%] top-[50%] h-[28%] w-1 origin-bottom" eje="y" retraso={0.12} />
        <Tramo activo={estado.semis.some((s) => s !== null)} className="left-[48%] top-[50%] h-1 w-[7%] origin-left" eje="x" retraso={0.26} />

        <div className="absolute right-0 top-1/2 w-[45%] -translate-y-1/2">
          {finalistas.map((equipo, i) => (
            <Casilla
              key={i}
              nombre={equipo}
              gano={estado.final === i}
              perdio={estado.final !== null && estado.final !== i}
              onClick={() => {
                setTocada(true)
                setEstado((previo) => ({ ...previo, final: i }))
              }}
            />
          ))}
        </div>

        <AnimatePresence>
          {campeon && (
            <motion.div
              key={campeon}
              className="absolute right-0 top-0 flex w-[45%] flex-col items-center"
              initial={{ opacity: 0, y: 40, scale: 0.6 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.15 }}
            >
              <img src={trofeo} alt="" className="h-24 object-contain" />
            </motion.div>
          )}
        </AnimatePresence>
        <p aria-live={tocada ? "polite" : "off"} className="absolute bottom-3 right-0 w-[45%] text-center font-semibold text-maiz-500">
          {campeon ? `${campeon}, campeón` : ""}
        </p>
      </div>
    </div>
  )
}

type CasillaProps = { nombre: string | null; gano: boolean; perdio: boolean; onClick: () => void }

function Casilla({ nombre, gano, perdio, onClick }: CasillaProps) {
  return (
    <button
      type="button"
      disabled={!nombre}
      aria-pressed={gano}
      onClick={onClick}
      className={cn(
        "foco mb-1 flex h-12 w-full items-center overflow-hidden px-3 text-left font-display text-2xl font-extrabold uppercase transition-colors duration-200 sm:px-4",
        gano ? "bg-aji-500 text-noche-950" : perdio ? "bg-noche-900 text-noche-400" : "bg-noche-700 text-sal",
        nombre && !gano && "hover:bg-noche-600 hover:text-sal",
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={nombre ?? "vacia"}
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className={cn("whitespace-nowrap", !nombre && "text-noche-300")}
        >
          {nombre ?? "Por definir"}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

type TramoProps = { activo: boolean; className: string; eje: "x" | "y"; retraso?: number }

function Tramo({ activo, className, eje, retraso = 0 }: TramoProps) {
  const escala = eje === "x" ? "scaleX" : "scaleY"
  return (
    <>
      <span aria-hidden className={cn("absolute bg-noche-700", className)} />
      <motion.span
        aria-hidden
        className={cn("absolute bg-aji-500", className)}
        initial={false}
        animate={{ [escala]: activo ? 1 : 0 }}
        transition={{ duration: 0.16, delay: activo ? retraso : 0, ease: "linear" }}
      />
    </>
  )
}

export default LlaveDemo
