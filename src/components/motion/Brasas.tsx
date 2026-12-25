import { useReducedMotion } from "framer-motion"
import { useEffect, useRef } from "react"

const COLORES = ["#FF5127", "#FFBE2E", "#FF7D54"]

/** Brasas cuadradas que suben por la pantalla. Se detiene cuando no se ve. */
function Brasas({ cantidad = 46, className }: { cantidad?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const quieto = useReducedMotion()

  useEffect(() => {
    const lienzo = ref.current
    const ctx = lienzo?.getContext("2d")
    if (quieto || !lienzo || !ctx) return

    let ancho = 0
    let alto = 0
    let cuadro = 0
    let previo = 0

    const nueva = (alAzar: boolean) => ({
      x: Math.random() * ancho,
      y: alAzar ? Math.random() * alto : alto + 10,
      lado: 2 + Math.floor(Math.random() * 3) * 2,
      sube: 22 + Math.random() * 58,
      deriva: Math.random() * 6.28,
      color: COLORES[Math.floor(Math.random() * COLORES.length)],
    })

    const medir = () => {
      const escala = Math.min(window.devicePixelRatio || 1, 2)
      ancho = lienzo.clientWidth
      alto = lienzo.clientHeight
      lienzo.width = ancho * escala
      lienzo.height = alto * escala
      ctx.setTransform(escala, 0, 0, escala, 0, 0)
    }

    medir()
    const total = ancho < 640 ? Math.round(cantidad / 2) : cantidad
    let brasas = Array.from({ length: total }, () => nueva(true))

    const pintar = (ahora: number) => {
      const dt = Math.min((ahora - previo) / 1000, 0.05)
      previo = ahora
      ctx.clearRect(0, 0, ancho, alto)
      brasas = brasas.map((b) => {
        b.y -= b.sube * dt
        b.deriva += dt
        ctx.globalAlpha = Math.max(0, Math.min(1, b.y / (alto * 0.75)))
        ctx.fillStyle = b.color
        ctx.fillRect(Math.round(b.x + Math.sin(b.deriva) * 14), Math.round(b.y), b.lado, b.lado)
        return b.y < -10 ? nueva(false) : b
      })
      cuadro = requestAnimationFrame(pintar)
    }

    const vista = new IntersectionObserver(([entrada]) => {
      cancelAnimationFrame(cuadro)
      if (!entrada.isIntersecting) return
      previo = performance.now()
      cuadro = requestAnimationFrame(pintar)
    })
    const tamano = new ResizeObserver(medir)
    vista.observe(lienzo)
    tamano.observe(lienzo)

    return () => {
      cancelAnimationFrame(cuadro)
      vista.disconnect()
      tamano.disconnect()
    }
  }, [cantidad, quieto])

  return <canvas ref={ref} aria-hidden className={className} />
}

export default Brasas
