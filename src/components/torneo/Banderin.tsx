import { motion } from "framer-motion"
import type { TorneoBase } from "@/lib/torneo"
import { cn } from "@/lib/utils"

type Props = { torneo: TorneoBase; className?: string }

/** Precio de la inscripcion en una etiqueta que cuelga del borde de la tarjeta. */
function Banderin({ torneo, className }: Props) {
  const monto = torneo.payment?.amount

  return (
    <motion.div
      className={cn("pointer-events-none absolute -top-2.5 origin-top", className)}
      // Flota por delante de la tarjeta cuando esta se inclina
      style={{ z: 34 }}
      initial={{ scaleY: 0 }}
      whileInView={{ scaleY: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.25 }}
    >
      <p
        className={cn(
          "banderin flex min-w-[5.25rem] origin-top flex-col items-center px-3 pb-8 pt-6 text-noche-950 group-hover:animate-balanceo",
          monto ? "bg-sal" : "bg-maiz-500",
        )}
      >
        {/* Doblez que abraza el borde superior */}
        <span aria-hidden className={cn("absolute inset-x-0 top-0 h-2.5", monto ? "bg-noche-200" : "bg-maiz-600")} />
        <span className="sr-only">Inscripción: </span>
        {monto ? (
          <>
            <span className="font-marcador text-5xl leading-[0.75]">{monto}</span>
            <span className="mt-1.5 font-display text-xl font-black leading-none">Bs</span>
          </>
        ) : (
          <span className="titular text-[1.75rem]">Gratis</span>
        )}
      </p>
    </motion.div>
  )
}

export default Banderin
