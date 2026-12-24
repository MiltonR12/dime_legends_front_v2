import { motion } from "framer-motion"

type Props = {
  children: React.ReactNode
  className?: string
  retraso?: number
  desde?: "abajo" | "izquierda" | "derecha"
}

const ORIGEN = { abajo: { y: 32 }, izquierda: { x: -48 }, derecha: { x: 48 } }

/** Entrada al hacer scroll. Se anima una sola vez. */
function Aparece({ children, className, retraso = 0, desde = "abajo" }: Props) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...ORIGEN[desde] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: retraso, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default Aparece
