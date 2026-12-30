import { motion, type Variants } from "framer-motion"
import { cn } from "@/lib/utils"

type Props = {
  lineas: string[]
  as?: "h1" | "h2"
  className?: string
  retraso?: number
}

const linea: Variants = {
  tapado: { y: "115%" },
  visible: (retraso: number) => ({
    y: "0%",
    transition: { duration: 0.75, delay: retraso, ease: [0.16, 1, 0.3, 1] },
  }),
}

/** Titular que sube linea por linea desde detras de una mascara. */
function Titular({ lineas, as = "h2", className, retraso = 0 }: Props) {
  const Etiqueta = as === "h1" ? motion.h1 : motion.h2

  return (
    // Se observa el titular entero: las lineas empiezan recortadas y el navegador no las daria por visibles
    <Etiqueta
      className={cn("titular", className)}
      aria-label={lineas.join(" ")}
      initial="tapado"
      whileInView="visible"
      viewport={{ once: true }}
    >
      {lineas.map((texto, i) => (
        // El relleno superior deja sitio a las tildes; el margen negativo lo compensa
        <span key={texto} aria-hidden className="-mt-[0.16em] block overflow-hidden pt-[0.16em]">
          <motion.span className="block" variants={linea} custom={retraso + i * 0.09}>
            {texto}{" "}
          </motion.span>
        </span>
      ))}
    </Etiqueta>
  )
}

export default Titular
