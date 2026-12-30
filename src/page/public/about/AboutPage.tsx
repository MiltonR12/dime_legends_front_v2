import { useAuth } from "@/hooks/auth"
import Cierre from "@/components/home/Cierre"
import Cifras from "@/components/nosotros/Cifras"
import Historia from "@/components/nosotros/Historia"
import Organizadores from "@/components/nosotros/Organizadores"
import Testimonios from "@/components/nosotros/Testimonios"
import Valores from "@/components/nosotros/Valores"
import Portada from "@/components/torneo/Portada"

function AboutPage() {
  const { isAuthenticated } = useAuth()

  return (
    <main className="min-h-screen overflow-x-clip bg-noche-950">
      <Portada lineas={["Sobre nosotros"]} texto="Dime Legends es la plataforma gaming que está revolucionando los esports en Bolivia" />
      <Historia />
      <Cifras />
      <Valores />
      <Organizadores />
      <Testimonios />
      <Cierre autenticado={isAuthenticated} lineas={["Sé parte de", "la leyenda"]} texto="Tu próxima victoria te está esperando. Crear tu cuenta es gratis." />
    </main>
  )
}

export default AboutPage
