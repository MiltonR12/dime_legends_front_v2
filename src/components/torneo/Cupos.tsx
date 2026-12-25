import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const MAXIMO_BLOQUES = 16

type Props = { equipos: number; maximo: number; className?: string }

/** Barra de cupos: un bloque por equipo, o por grupo de equipos si el torneo es grande. */
function Cupos({ equipos, maximo, className }: Props) {
  if (!maximo) {
    return <p className={cn("text-noche-200", className)}>{equipos} {equipos === 1 ? "equipo" : "equipos"}, sin límite</p>
  }

  const bloques = Math.min(maximo, MAXIMO_BLOQUES)
  const ocupados = Math.min(bloques, Math.ceil((equipos / maximo) * bloques))

  return (
    <div className={className}>
      <p className="flex items-baseline justify-between text-noche-200">
        <span>Equipos</span>
        <span className="font-marcador text-2xl leading-none text-sal">{equipos}/{maximo}</span>
      </p>
      <div aria-hidden className="mt-2 flex gap-1">
        {Array.from({ length: bloques }, (_, i) => (
          <span key={i} className="h-2.5 flex-1 bg-noche-700">
            {i < ocupados && (
              <motion.span
                className="block h-full bg-maiz-500"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.05, delay: 0.25 + i * 0.05 }}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

export default Cupos
