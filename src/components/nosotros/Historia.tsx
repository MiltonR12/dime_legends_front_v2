import { useRef } from "react"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion"
import equipo from "@/assets/imgs/arte/nosotros-historia.webp"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"
import { HISTORIA } from "./datos"

/** Imagen fija a un lado y un texto que se enciende palabra por palabra al bajar. */
function Historia() {
  const seccion = useRef<HTMLElement>(null)
  const texto = useRef<HTMLDivElement>(null)
  const quieto = useReducedMotion()
  const { scrollYProgress: paso } = useScroll({ target: seccion, offset: ["start end", "end start"] })
  const { scrollYProgress: lectura } = useScroll({ target: texto, offset: ["start 0.8", "end 0.6"] })
  const imagenY = useTransform(paso, [0, 1], quieto ? ["0%", "0%"] : ["-9%", "9%"])

  const total = HISTORIA.join(" ").split(" ").length
  let puesto = 0

  return (
    <section ref={seccion} className="py-20 lg:py-28">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <motion.div
            className="escalon escalon-lg relative h-[62vh] overflow-hidden bg-noche-800 lg:sticky lg:top-[8vh] lg:h-[84vh]"
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.img
              src={equipo}
              alt="Cinco compañeros de equipo abrazados, de espaldas, a punto de salir a la arena"
              loading="lazy"
              className="absolute -top-[10%] h-[120%] w-full object-cover"
              style={{ y: imagenY }}
            />
          </motion.div>
        </div>

        <div className="lg:py-[14vh]">
          <Titular lineas={["Una comunidad", "que compite"]} className="text-[clamp(3.75rem,8vw,7rem)]" />
          <div ref={texto} className="mt-10 space-y-10 text-[clamp(1.6rem,3vw,2.6rem)] font-semibold leading-[1.28] lg:mt-14 lg:space-y-14">
            {HISTORIA.map((frase) => (
              <p key={frase}>
                {frase.split(" ").map((palabra, i) => (
                  <Palabra key={i} avance={lectura} desde={puesto++ / total} largo={3 / total} fija={Boolean(quieto)}>{palabra}</Palabra>
                ))}
              </p>
            ))}
          </div>
          <Aparece className="mt-12">
            <Link to="/torneos" className="btn btn-aji escalon group">
              Ver torneos <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Aparece>
        </div>
      </div>
    </section>
  )
}

type PalabraProps = { children: string; avance: MotionValue<number>; desde: number; largo: number; fija: boolean }

function Palabra({ children, avance, desde, largo, fija }: PalabraProps) {
  const opacity = useTransform(avance, [desde, Math.min(1, desde + largo)], [0.22, 1])
  return <motion.span style={{ opacity: fija ? 1 : opacity }}>{children} </motion.span>
}

export default Historia
