import { useEffect } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"

function NotFoundPage() {
  // El servidor contesta 200 a cualquier dirección: esto evita que Google guarde las que no existen
  useEffect(() => {
    const meta = Object.assign(document.createElement("meta"), { name: "robots", content: "noindex" })
    document.head.append(meta)
    return () => meta.remove()
  }, [])

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-aji-500 px-4 text-center text-noche-950">
      <motion.p
        aria-hidden
        className="titular text-[42vw] !leading-[0.75] lg:text-[24rem]"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        404
      </motion.p>
      <h1 className="titular mt-8 text-5xl">Fuera del mapa</h1>
      <p className="mt-3 text-xl font-medium">La página que buscas no existe o cambió de lugar.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-noche escalon">Ir al inicio</Link>
        <Link to="/torneos" className="btn btn-borde escalon">Ver torneos</Link>
      </div>
    </main>
  )
}

export default NotFoundPage
