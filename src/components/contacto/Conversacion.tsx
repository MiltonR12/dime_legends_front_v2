import { AnimatePresence, motion } from "framer-motion"
import cabina from "@/assets/imgs/arte/contacto-cabina.webp"
import logo from "@/assets/imgs/logos/logomandar.png"
import { cn } from "@/lib/utils"
import EscudoEquipo from "../torneo/EscudoEquipo"

export type EstadoMensaje = "escribiendo" | "enviando" | "enviado" | "fallo"

const SUAVE = [0.16, 1, 0.3, 1] as const
const PIE: Record<EstadoMensaje, string> = {
  escribiendo: "Así se verá tu mensaje",
  enviando: "Enviando...",
  enviado: "Enviado",
  fallo: "No se envió",
}

type Props = { nombre: string; mensaje: string; estado: EstadoMensaje }

/** Chat que refleja el formulario mientras se escribe. Es un eco visual: el lector de pantalla no lo necesita. */
function Conversacion({ nombre, mensaje, estado }: Props) {
  const vacio = !mensaje.trim()

  return (
    <div aria-hidden className="escalon escalon-lg relative flex h-full min-h-[36rem] flex-col justify-end overflow-hidden bg-noche-800">
      <img src={cabina} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_20%]" />
      <div className="absolute inset-0 bg-gradient-to-t from-noche-800 from-20% via-noche-800/60 via-50% to-transparent to-75%" />

      {/* La señal sale del chat cuando el mensaje se envia */}
      {estado === "enviado" && [0, 1, 2].map((onda) => (
        <motion.span
          key={onda}
          className="chakana absolute bottom-24 left-1/2 h-32 w-32 bg-aji-500"
          style={{ x: "-50%" }}
          initial={{ scale: 0, opacity: 0.7 }}
          animate={{ scale: 9, opacity: 0 }}
          transition={{ duration: 1.5, delay: onda * 0.22, ease: "easeOut" }}
        />
      ))}

      <div className="relative space-y-5 p-6 sm:p-9">
        <motion.div
          className="flex items-end gap-3"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3, ease: SUAVE }}
        >
          <EscudoEquipo imagen={logo} className="h-12 w-12 bg-noche-950" />
          <p className="escalon bg-noche-600 px-5 py-4 text-lg font-medium">¡Hola! ¿En qué te ayudamos?</p>
        </motion.div>

        <motion.div
          className="flex items-end justify-end gap-3"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.7, ease: SUAVE }}
        >
          <div className="min-w-0 max-w-[82%]">
            <motion.div
              className={cn("escalon px-5 py-4 text-lg font-medium text-noche-950 transition-colors duration-200", estado === "enviado" ? "bg-maiz-500" : "bg-aji-500")}
              animate={estado === "enviado" ? { scale: [1, 1.08, 1] } : { scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              {nombre && <p className="truncate font-bold">{nombre}</p>}
              {vacio ? (
                <span className="flex h-7 items-center gap-2">
                  {[0, 1, 2].map((punto) => (
                    <span key={punto} className="h-2.5 w-2.5 animate-cargando bg-noche-950" style={{ animationDelay: `${punto * 0.18}s` }} />
                  ))}
                </span>
              ) : (
                // Si el texto es largo se ve el final, que es lo que se esta escribiendo
                <span className="flex max-h-56 flex-col justify-end overflow-hidden">
                  <span className="whitespace-pre-wrap break-words">{mensaje}</span>
                </span>
              )}
            </motion.div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={estado}
                className="mt-2 text-right text-noche-100"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
              >
                {PIE[estado]}
              </motion.p>
            </AnimatePresence>
          </div>
          <EscudoEquipo nombre={nombre || "Tú"} className="mb-8 h-12 w-12 bg-noche-950 text-2xl" />
        </motion.div>
      </div>
    </div>
  )
}

export default Conversacion
