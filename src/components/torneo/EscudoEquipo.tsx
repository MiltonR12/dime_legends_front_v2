import { useState } from "react"
import { cn } from "@/lib/utils"

type Props = { nombre?: string; imagen?: string | null; className?: string }

const iniciales = (nombre: string) =>
  nombre.split(" ").filter(Boolean).map((palabra) => palabra[0]).join("").slice(0, 2).toUpperCase()

/** Imagen del equipo o la persona; si falta o no carga, sus iniciales. */
function EscudoEquipo({ nombre, imagen, className }: Props) {
  const [rota, setRota] = useState<string | null>(null)

  return (
    <span className={cn("escalon escalon-sm flex shrink-0 items-center justify-center overflow-hidden bg-noche-950 font-marcador text-maiz-500", className)}>
      {imagen && imagen !== rota ? (
        <img src={imagen} alt="" loading="lazy" onError={() => setRota(imagen)} className="h-full w-full object-cover" />
      ) : nombre ? iniciales(nombre) : "?"}
    </span>
  )
}

export default EscudoEquipo
