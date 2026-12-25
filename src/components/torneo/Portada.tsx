import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { cn } from "@/lib/utils"
import arena from "@/assets/imgs/arte/arena.webp"
import Brasas from "../motion/Brasas"
import Titular from "../motion/Titular"

type Props = {
  lineas: string[]
  texto: string
  /** Color de la franja siguiente, para que el borde escalonado la continue */
  borde?: string
  className?: string
  imagen?: string
  /** Punto de la imagen que no debe recortarse */
  foco?: string
}

/** Cabecera de pagina con la arena en paralaje. */
function Portada({ lineas, texto, borde = "text-noche-950", className, imagen = arena, foco = "70% 60%" }: Props) {
  const ref = useRef<HTMLElement>(null)
  const quieto = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const fondoY = useTransform(scrollYProgress, [0, 1], quieto ? ["0%", "0%"] : ["0%", "28%"])

  return (
    <header ref={ref} className="relative flex min-h-[max(24rem,54vh)] flex-col justify-end overflow-hidden">
      <motion.img
        src={imagen}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ scale: 1.25 }}
        animate={{ scale: 1.05 }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: fondoY, objectPosition: foco }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-noche-950 via-noche-950/50 to-transparent" />
      {/* Sombra para que el menu se lea sobre imagenes claras */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-noche-950/80 to-transparent" />
      <Brasas cantidad={28} className="absolute inset-0 h-full w-full" />
      <div className="relative mx-auto w-full max-w-[1320px] px-4 pb-16 pt-28 sm:px-6">
        <Titular as="h1" lineas={lineas} retraso={0.35} className={cn("text-[clamp(4.5rem,13vw,11rem)]", className)} />
        <p className="mt-2 max-w-xl text-lg text-noche-100 sm:text-xl">{texto}</p>
      </div>
      <div aria-hidden className={cn("greca absolute inset-x-0 -bottom-px", borde)} />
    </header>
  )
}

export default Portada
