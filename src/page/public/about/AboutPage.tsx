import { useSelector } from "react-redux"
import type { RootState } from "@/app/store"
import Cierre from "@/components/home/Cierre"
import Cifras from "@/components/nosotros/Cifras"
import Creadores from "@/components/nosotros/Creadores"
import Historia from "@/components/nosotros/Historia"
import Testimonios from "@/components/nosotros/Testimonios"
import Valores from "@/components/nosotros/Valores"
import Portada from "@/components/torneo/Portada"

function AboutPage() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth)

  return (
    <main className="min-h-screen overflow-x-clip bg-noche-950">
      <Portada lineas={["Sobre nosotros"]} texto="La plataforma gaming que está revolucionando los esports en Bolivia" />
      <Historia />
      <Cifras />
      <Valores />
      <Creadores />
      <Testimonios />
      <Cierre autenticado={isAuthenticated} lineas={["Sé parte de", "la leyenda"]} texto="Tu próxima victoria te está esperando. Crear tu cuenta es gratis." />
    </main>
  )
}

export default AboutPage
