import { useState } from "react"
import { Play } from "lucide-react"

const RUTA = "/videos/v1/como-inscribirse"

/** El video pesa: solo se descarga cuando alguien lo abre. */
function VideoInscripcion() {
  const [abierto, setAbierto] = useState(false)

  if (abierto) {
    return (
      <div className="escalon bg-noche-900 p-4 lg:col-span-2">
        <video
          src={`${RUTA}.mp4`}
          poster={`${RUTA}.webp`}
          controls
          autoPlay
          playsInline
          className="mx-auto aspect-[9/16] max-h-[75vh] w-auto max-w-full bg-noche-950"
        >
          Tu navegador no puede mostrar el video.
        </video>
        <button type="button" onClick={() => setAbierto(false)} className="foco mx-auto mt-3 block h-11 px-3 font-semibold text-maiz-500 hover:text-sal">
          Cerrar video
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setAbierto(true)}
      className="foco escalon group flex w-full items-center gap-4 bg-noche-800 p-3 text-left transition-colors duration-150 hover:bg-noche-700 sm:gap-6 lg:col-span-2"
    >
      <span className="relative block h-28 w-20 shrink-0 overflow-hidden bg-noche-950">
        <img src={`${RUTA}.webp`} alt="" width={540} height={960} className="h-full w-full object-cover" />
        <span className="absolute inset-0 m-auto grid h-11 w-11 place-items-center rounded-full bg-maiz-500 text-noche-950">
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>
      </span>
      <span className="min-w-0">
        <span className="titular block text-3xl sm:text-4xl">¿Primera vez? Mira cómo se hace</span>
        <span className="mt-1 block text-noche-100">Todos los pasos para inscribir a tu equipo, en menos de dos minutos.</span>
      </span>
    </button>
  )
}

export default VideoInscripcion
