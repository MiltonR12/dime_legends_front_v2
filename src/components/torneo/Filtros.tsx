import { useId } from "react"
import { motion } from "framer-motion"
import { Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

type Opcion = { valor: string; texto: string }

type SelectorProps = {
  titulo: string
  opciones: Opcion[]
  valor: string
  onCambio: (valor: string) => void
  className?: string
}

/** Grupo de opciones con un marcador que viaja hasta la elegida. */
export function Selector({ titulo, opciones, valor, onCambio, className }: SelectorProps) {
  const id = useId()
  return (
    <div role="group" aria-label={titulo} className={cn("sin-barra flex overflow-x-auto", className)}>
      {opciones.map((opcion) => {
        const elegida = opcion.valor === valor
        return (
          <button
            key={opcion.valor}
            type="button"
            aria-pressed={elegida}
            onClick={() => onCambio(opcion.valor)}
            className={cn(
              "foco relative min-h-11 shrink-0 whitespace-nowrap px-3 sm:px-4 font-semibold transition-colors duration-150",
              elegida ? "text-noche-950" : "text-noche-100 hover:text-maiz-500",
            )}
          >
            {elegida && (
              <motion.span
                layoutId={id}
                className="escalon escalon-sm absolute inset-0 bg-maiz-500"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative">{opcion.texto}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Buscador({ valor, onCambio }: { valor: string; onCambio: (valor: string) => void }) {
  return (
    <div className="relative flex-1">
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-noche-300" />
      <input
        type="text"
        inputMode="search"
        aria-label="Buscar torneo por nombre"
        placeholder="Buscar por nombre"
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        className="foco escalon escalon-sm h-12 w-full bg-noche-800 pl-12 pr-12 text-lg text-sal placeholder:text-noche-300"
      />
      {valor && (
        <button
          type="button"
          aria-label="Borrar búsqueda"
          onClick={() => onCambio("")}
          className="foco absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-noche-200 hover:text-maiz-500"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  )
}

export function Desde({ valor, onCambio }: { valor: string; onCambio: (valor: string) => void }) {
  return (
    <label className="escalon escalon-sm flex h-12 shrink-0 items-center gap-3 bg-noche-800 px-4 text-noche-100 focus-within:bg-noche-700">
      Desde
      <input
        type="date"
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sal outline-none [color-scheme:dark]"
      />
    </label>
  )
}
