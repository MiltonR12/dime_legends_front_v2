import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useState } from "react"

const restante = (hasta: string) => {
  const s = Math.max(0, Math.floor((new Date(hasta).getTime() - Date.now()) / 1000))
  return [
    { unidad: "días", valor: Math.floor(s / 86400) },
    { unidad: "horas", valor: Math.floor((s % 86400) / 3600) },
    { unidad: "min", valor: Math.floor((s % 3600) / 60) },
    { unidad: "seg", valor: s % 60 },
  ]
}

/** Marcador con cuenta regresiva; cada cifra cae al cambiar. */
function CuentaAtras({ hasta }: { hasta: string }) {
  const [partes, setPartes] = useState(() => restante(hasta))

  useEffect(() => {
    setPartes(restante(hasta))
    const id = setInterval(() => setPartes(restante(hasta)), 1000)
    return () => clearInterval(id)
  }, [hasta])

  return (
    <div role="timer" aria-label={partes.map((p) => `${p.valor} ${p.unidad}`).join(", ")} className="flex gap-2">
      {partes.map(({ unidad, valor }) => (
        <div key={unidad} aria-hidden className="w-14 text-center sm:w-16">
          <div className="escalon escalon-sm relative h-12 overflow-hidden bg-noche-800 font-marcador text-4xl leading-[3rem] text-maiz-500 sm:h-14 sm:text-5xl sm:leading-[3.5rem]">
            <AnimatePresence initial={false}>
              <motion.span
                key={valor}
                className="absolute inset-0"
                initial={{ y: "-100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }}
              >
                {String(valor).padStart(2, "0")}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="mt-1 block text-sm text-noche-300">{unidad}</span>
        </div>
      ))}
    </div>
  )
}

export default CuentaAtras
