import { Play } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const RUTA = "/videos/v1/como-inscribirse"

/** El video pesa: solo se descarga cuando alguien lo abre, y se detiene al cerrar la ventana. */
function VideoInscripcion() {
  return (
    <Dialog>
      <DialogTrigger className="foco escalon group flex w-full items-center gap-4 bg-noche-800 p-3 text-left transition-colors duration-150 hover:bg-noche-700 sm:gap-6 lg:col-span-2">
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
      </DialogTrigger>
      <DialogContent className="w-max max-w-none border-0 bg-noche-900">
        <DialogHeader className="border-0 px-4 py-4">
          <DialogTitle className="text-sal">Cómo inscribirse</DialogTitle>
          <DialogDescription className="sr-only">Video con todos los pasos para inscribir a tu equipo</DialogDescription>
        </DialogHeader>
        {/* El alto manda y el ancho sale de la proporción: la ventana no salta cuando carga el video. */}
        <video
          src={`${RUTA}.mp4`}
          poster={`${RUTA}.webp`}
          controls
          autoPlay
          playsInline
          className="aspect-[9/16] h-[min(calc(100dvh-6rem),calc((100vw-2rem)*16/9),52rem)] bg-noche-950"
        >
          Tu navegador no puede mostrar el video.
        </video>
      </DialogContent>
    </Dialog>
  )
}

export default VideoInscripcion
