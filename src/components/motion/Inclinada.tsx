import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion"
import { cn } from "@/lib/utils"

type Props = { children: React.ReactNode; className?: string; grados?: number }

const RESORTE = { stiffness: 260, damping: 22, mass: 0.6 }

/** Tarjeta que se inclina hacia el cursor, con un brillo que lo sigue. Solo con raton. */
function Inclinada({ children, className, grados = 7 }: Props) {
  const quieto = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const brillo = useSpring(0, RESORTE)
  const rotateY = useSpring(useTransform(px, [0, 1], [-grados, grados]), RESORTE)
  const rotateX = useSpring(useTransform(py, [0, 1], [grados, -grados]), RESORTE)
  const bx = useTransform(px, (v) => `${v * 100}%`)
  const by = useTransform(py, (v) => `${v * 100}%`)
  const fondo = useMotionTemplate`radial-gradient(420px circle at ${bx} ${by}, rgba(246,241,231,0.22), transparent 60%)`

  const mover = (e: React.PointerEvent<HTMLDivElement>) => {
    if (quieto || e.pointerType !== "mouse") return
    const caja = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - caja.left) / caja.width)
    py.set((e.clientY - caja.top) / caja.height)
    brillo.set(1)
  }

  const salir = () => {
    px.set(0.5)
    py.set(0.5)
    brillo.set(0)
  }

  return (
    <div className="h-full [perspective:1100px]" onPointerMove={mover} onPointerLeave={salir}>
      <motion.div className={cn("relative h-full [transform-style:preserve-3d]", className)} style={{ rotateX, rotateY }}>
        {children}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-20" style={{ background: fondo, opacity: brillo }} />
      </motion.div>
    </div>
  )
}

export default Inclinada
