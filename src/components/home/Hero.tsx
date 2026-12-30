import { useRef } from "react"
import { Link } from "react-router-dom"
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import { ArrowRight } from "lucide-react"
import type { ListTournament } from "@/app/api/tournament/tournament.types"
import type { User } from "@/app/api/auth/auth.types"
import { createTournamentPath } from "@/lib/roles"
import arena from "@/assets/imgs/arte/arena.webp"
import heroina from "@/assets/imgs/arte/heroina.webp"
import Brasas from "../motion/Brasas"
import Titular from "../motion/Titular"
import FranjaProximo from "./FranjaProximo"

const SUAVE = { stiffness: 90, damping: 20 }

type Props = { torneo?: ListTournament; cargando: boolean; usuario: User | null }

function Hero({ torneo, cargando, usuario }: Props) {
  const ref = useRef<HTMLElement>(null)
  const quieto = useReducedMotion()

  // Profundidad al bajar: el fondo se queda atras y la heroina se adelanta
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const arenaY = useTransform(scrollYProgress, [0, 1], quieto ? ["0%", "0%"] : ["0%", "22%"])
  const heroinaY = useTransform(scrollYProgress, [0, 1], quieto ? ["0%", "0%"] : ["0%", "-9%"])
  const cruzGiro = useTransform(scrollYProgress, [0, 1], quieto ? [0, 0] : [0, 90])
  const textoY = useTransform(scrollYProgress, [0, 1], quieto ? ["0%", "0%"] : ["0%", "45%"])

  // Profundidad con el cursor
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, SUAVE)
  const sy = useSpring(my, SUAVE)
  const heroinaMX = useTransform(sx, (v) => v * -34)
  const heroinaMY = useTransform(sy, (v) => v * -18)
  const cruzMX = useTransform(sx, (v) => v * 26)
  const arenaMX = useTransform(sx, (v) => v * 16)

  const mover = (e: React.PointerEvent) => {
    if (quieto || e.pointerType !== "mouse") return
    mx.set(e.clientX / window.innerWidth - 0.5)
    my.set(e.clientY / window.innerHeight - 0.5)
  }

  return (
    <section ref={ref} onPointerMove={mover} className="relative bg-noche-950">
      <div className="relative h-[100svh] max-h-[1000px] min-h-[660px] overflow-hidden">
        <motion.div className="absolute inset-0" style={{ y: arenaY }}>
          <motion.img
            src={arena}
            alt=""
            className="h-full w-full scale-110 object-cover object-[72%_center]"
            style={{ x: arenaMX }}
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-noche-950 via-noche-950/60 to-transparent lg:bg-gradient-to-r lg:via-noche-950/50" />

        {/* Chakana detras de la heroina */}
        <motion.div
          aria-hidden
          className="absolute right-[-14%] top-[12%] aspect-square w-[88vw] sm:right-[2%] sm:w-[62vh] lg:right-[9%] lg:top-[15%] lg:w-[78vh] lg:max-w-[760px]"
          style={{ x: cruzMX, rotate: cruzGiro }}
        >
          <motion.div
            className="chakana h-full w-full bg-aji-500"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </motion.div>

        <Brasas className="absolute inset-0 h-full w-full" />

        <motion.div
          className="absolute right-[-20%] top-[9%] h-[82%] sm:right-[-4%] sm:h-[105%] lg:right-[5%] lg:top-[10%] lg:h-[124%]"
          style={{ y: heroinaY }}
        >
          <motion.div className="h-full" style={{ x: heroinaMX, y: heroinaMY }}>
            <motion.img
              src={heroina}
              alt="Heroína andina con armadura de chakanas, sombrero y trenzas al viento"
              width={880}
              height={1320}
              className="h-full w-auto max-w-none"
              initial={{ opacity: 0, x: 160 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </motion.div>
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-noche-950 via-noche-950/80 to-transparent lg:hidden" />

        <motion.div
          className="relative mx-auto flex h-full max-w-[1320px] flex-col justify-end px-4 pb-12 sm:px-6 lg:justify-center lg:pb-10 lg:pt-16"
          style={{ y: textoY }}
        >
          <Titular
            as="h1"
            lineas={["El trono", "te espera"]}
            retraso={0.4}
            className="text-[clamp(4.75rem,21vw,8rem)] lg:text-[clamp(8rem,13.5vw,13rem)]"
          />
          <motion.p
            className="mt-5 max-w-[30rem] text-lg text-noche-100 sm:text-xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.75 }}
          >
            Dime Legends reúne los torneos de Mobile Legends, Free Fire y más juegos en Bolivia. Inscribe a tu equipo, juega tu llave y sigue cada resultado.
          </motion.p>
          <motion.div
            className="mt-7 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
          >
            <Link to="/torneos" className="btn btn-aji escalon group">
              Ver torneos <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link to={createTournamentPath(usuario)} className="btn btn-borde escalon">
              {usuario ? "Crear torneo" : "Crear cuenta"}
            </Link>
          </motion.div>
        </motion.div>
      </div>

      <FranjaProximo torneo={torneo} cargando={cargando} />
    </section>
  )
}

export default Hero
