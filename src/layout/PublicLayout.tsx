import Cortina from "@/components/motion/Cortina"
import Footer from "@/components/ui/Footer"
import NavBar from "@/components/ui/NavBar"
import { AnimatePresence, motion } from "framer-motion"
import { useLayoutEffect } from "react"
import { useLocation, useOutlet } from "react-router-dom"

function PublicLayout() {
  const { pathname } = useLocation()
  // useOutlet en vez de <Outlet/>: la pagina que sale conserva su contenido mientras se anima
  const pagina = useOutlet()

  return (
    <>
      <NavBar />
      <AnimatePresence mode="wait">
        <motion.div key={pathname} data-transicion initial="tapada" animate="abierta" exit="salida">
          <DesdeArriba />
          {pagina}
          <Footer />
          <Cortina />
        </motion.div>
      </AnimatePresence>
    </>
  )
}

/** Vuelve al inicio al montar la pagina nueva, cuando el telon ya tapa todo. */
function DesdeArriba() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])
  return null
}

export default PublicLayout
