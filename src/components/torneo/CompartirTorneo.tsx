import { Share2 } from "lucide-react"
import { FaWhatsapp } from "react-icons/fa"
import { CustomToast } from "@/lib/handleToast"

const enlace = "inline-flex items-center gap-2 py-2 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500"

/** El enlace ya trae el afiche y los datos en su vista previa, por eso el mensaje es corto. */
function CompartirTorneo({ id, nombre }: { id: string; nombre: string }) {
  const url = `${window.location.origin}/torneo/${id}`
  const mensaje = `Mira este torneo: ${nombre.trim()}\n${url}`

  const compartir = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: nombre.trim(), url })
        return
      }
      await navigator.clipboard.writeText(url)
      CustomToast.success("Enlace copiado")
    } catch (error) {
      // Cerrar el menú de compartir no es un error.
      if (error instanceof DOMException && error.name === "AbortError") return
      CustomToast.error("No se pudo compartir el enlace")
    }
  }

  return (
    <>
      <button type="button" onClick={compartir} className="btn btn-borde escalon">
        <Share2 aria-hidden className="h-5 w-5" /> Compartir
      </button>
      <a href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer" className={enlace}>
        <FaWhatsapp aria-hidden className="h-5 w-5" /> Enviar por WhatsApp
      </a>
    </>
  )
}

export default CompartirTorneo
