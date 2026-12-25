import { useState } from "react"
import { CircleHelp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const TIPS = [
  "Arrastra un versus para moverlo. Se guarda solo.",
  "Une el punto verde (gana) o rojo (pierde) de un versus con un hueco de otro: el equipo avanza solo al marcar el ganador.",
  "Haz clic en un equipo para marcarlo ganador; vuelve a pulsarlo para deshacerlo.",
  "Selecciona una línea y pulsa Supr para quitar la conexión.",
  "Doble clic en un versus para editarlo; clic derecho para duplicar, quitar conexiones o eliminar.",
  "Ctrl+Z deshace y Ctrl+Y rehace.",
]

const SEEN_KEY = "bracket-help-seen"

/** La primera vez que hay versus se abre sola; con el bracket vacío taparía el botón para generarlo. */
function BracketHelp({ hasBattles }: { hasBattles: boolean }) {
  const [chosen, setOpen] = useState<boolean | null>(null)
  const open = chosen ?? (hasBattles && window.innerWidth >= 1024 && !localStorage.getItem(SEEN_KEY))

  const change = (next: boolean) => {
    if (!next) localStorage.setItem(SEEN_KEY, "1")
    setOpen(next)
  }

  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger asChild>
        <Button type="button" size="sm" variant="ghost">
          <CircleHelp /> Ayuda
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-4">
        <h2 className="mb-2 text-sm font-semibold">Cómo usar el bracket</h2>
        <ul className="list-disc space-y-1.5 pl-4 text-[13px] leading-5 text-admin-muted">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

export default BracketHelp
