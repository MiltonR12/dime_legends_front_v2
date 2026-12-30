import { Link, useLocation, useOutlet } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft } from "lucide-react"
import heroina from "@/assets/imgs/arte/heroina.webp"
import logo from "@/assets/imgs/logos/logo.webp"
import Brasas from "@/components/motion/Brasas"

function AuthLayout() {
  const { pathname } = useLocation()
  const formulario = useOutlet()

  return (
    <main className="grid min-h-screen bg-noche-950 lg:grid-cols-[1fr_1.05fr]">
      <section className="flex flex-col px-4 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" aria-label="Dime Legends, ir al inicio">
            <img src={logo} alt="" className="h-12 w-12 object-contain" />
            <span className="font-display text-2xl font-black uppercase leading-none">Dime Legends</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 py-3 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500">
            <ArrowLeft className="h-5 w-5" /> Inicio
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, x: 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -32, transition: { duration: 0.14 } }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              {formulario}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <aside aria-hidden className="sticky top-0 hidden h-screen overflow-hidden bg-aji-500 lg:block">
        <motion.div
          className="chakana absolute left-1/2 top-1/2 aspect-square w-[118%] bg-noche-950"
          // El centrado va en Motion: su transform reemplaza al de las clases
          style={{ x: "-50%", y: "-50%" }}
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
        <Brasas cantidad={36} className="absolute inset-0 h-full w-full" />
        <motion.img
          src={heroina}
          alt=""
          className="absolute left-1/2 top-[7%] h-[122%] w-auto max-w-none"
          style={{ x: "-50%" }}
          initial={{ opacity: 0, y: 120 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        />
      </aside>
    </main>
  )
}

export default AuthLayout
