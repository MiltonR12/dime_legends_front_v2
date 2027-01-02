import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

type Opcion = { valor: string; texto: string }

type Props = {
  valor: string
  onCambio: (valor: string) => void
  opciones: readonly Opcion[]
  placeholder: string
  etiqueta: string
  className?: string
}

/** El selector del panel, con los colores de las páginas públicas. */
function SelectPublico({ valor, onCambio, opciones, placeholder, etiqueta, className }: Props) {
  return (
    <Select value={valor || undefined} onValueChange={onCambio}>
      <SelectTrigger
        aria-label={etiqueta}
        className={cn(
          "h-12 rounded-none border-2 border-noche-700 bg-noche-900 text-lg text-sal hover:border-noche-500 focus-visible:border-aji-500 focus-visible:ring-0 data-[placeholder]:text-noche-400 data-[state=open]:border-aji-500 md:h-12 [&>svg]:text-noche-200",
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="rounded-none border-2 border-noche-700 bg-noche-900 text-sal">
        {opciones.map((opcion) => (
          <SelectItem key={opcion.valor} value={opcion.valor} className="rounded-none py-2.5 text-base focus:bg-noche-700 focus:text-sal md:py-2.5">
            {opcion.texto}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default SelectPublico
