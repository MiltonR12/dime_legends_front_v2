import { useRef } from "react"
import { Link } from "react-router-dom"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import trofeo from "@/assets/imgs/arte/trofeo.webp"
import Titular from "../motion/Titular"

type Props = { autenticado: boolean; lineas?: string[]; texto?: string }

function Cierre({
  autenticado,
  lineas = ["¿Listo para", "competir?"],
  texto = "Crear tu cuenta es gratis. Arma tu equipo y entra a la próxima llave.",
}: Props) {
  const ref = useRef<HTMLElement>(null)
  const quieto = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const trofeoY = useTransform(scrollYProgress, [0, 1], quieto ? ["0%", "0%"] : ["22%", "-22%"])
  const cruzGiro = useTransform(scrollYProgress, [0, 1], quieto ? [0, 0] : [-45, 45])

  return (
    <section ref={ref} className="relative bg-aji-500 text-noche-950">
      <div aria-hidden className="greca absolute inset-x-0 -top-6 text-aji-500" />
      <div className="mx-auto grid max-w-[1320px] items-center gap-8 overflow-hidden px-4 py-16 sm:px-6 md:grid-cols-[1.2fr_1fr] lg:py-20">
        <div>
          <Titular lineas={lineas} className="text-[clamp(4.25rem,11vw,9.5rem)]" />
          <p className="mt-5 max-w-[32rem] text-xl font-medium">
            {texto}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={autenticado ? "/torneos" : "/register"} className="btn btn-noche escalon">
              {autenticado ? "Buscar torneo" : "Crear cuenta"}
            </Link>
            {!autenticado && <Link to="/torneos" className="btn btn-borde escalon">Ver torneos</Link>}
          </div>
        </div>
        <div className="relative mx-auto flex aspect-square w-full max-w-[420px] items-center justify-center">
          <motion.div aria-hidden className="chakana absolute inset-0 bg-noche-950" style={{ rotate: cruzGiro }} />
          <motion.div className="relative w-[78%]" style={{ y: trofeoY }}>
            <img src={trofeo} alt="Trofeo de campeón con forma de chakana" loading="lazy" className="w-full animate-flotar" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Cierre
