import { animate, useInView, useReducedMotion } from "framer-motion"
import { useEffect, useRef } from "react"

/** Numero que cuenta desde cero al entrar en pantalla. */
function Contador({ valor, className }: { valor: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const visible = useInView(ref, { once: true })
  const quieto = useReducedMotion()

  useEffect(() => {
    const nodo = ref.current
    if (!nodo || !visible) return
    const pintar = (n: number) => (nodo.textContent = Math.round(n).toLocaleString("es"))
    if (quieto) {
      pintar(valor)
      return
    }
    const control = animate(0, valor, { duration: 1.1, ease: "easeOut", onUpdate: pintar })
    return () => control.stop()
  }, [visible, valor, quieto])

  return <span ref={ref} className={className}>0</span>
}

export default Contador
