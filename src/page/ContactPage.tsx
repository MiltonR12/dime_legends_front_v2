import senal from "@/assets/imgs/arte/contacto-senal.webp"
import Atencion from "@/components/contacto/Atencion"
import Canales from "@/components/contacto/Canales"
import Escribenos from "@/components/contacto/Escribenos"
import Preguntas from "@/components/contacto/Preguntas"
import Portada from "@/components/torneo/Portada"

function ContactPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-noche-950">
      <Portada
        lineas={["Contacto"]}
        texto="¿Tienes preguntas sobre nuestros torneos? Estamos aquí para ayudarte"
        imagen={senal}
        foco="78% 40%"
      />
      <Canales />
      <Escribenos />
      <Atencion />
      <Preguntas />
    </main>
  )
}

export default ContactPage
