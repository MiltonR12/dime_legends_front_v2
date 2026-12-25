import { motion, type Variants } from "framer-motion"

const COLUMNAS = 6

const columna: Variants = {
  tapada: { y: "0%" },
  abierta: (i: number) => ({
    y: "-101%",
    transition: { duration: 0.42, delay: 0.05 + i * 0.045, ease: [0.76, 0, 0.24, 1] },
  }),
  salida: (i: number) => ({
    y: ["101%", "0%"],
    transition: { duration: 0.28, delay: i * 0.03, ease: [0.76, 0, 0.24, 1] },
  }),
}

/**
 * Telon escalonado entre paginas. Hereda los estados "tapada", "abierta" y "salida"
 * del contenedor animado que lo envuelve.
 */
function Cortina() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] flex">
      {Array.from({ length: COLUMNAS }, (_, i) => (
        <motion.div key={i} custom={i} variants={columna} className="-ml-px h-full flex-1 bg-aji-500" />
      ))}
    </div>
  )
}

export default Cortina
