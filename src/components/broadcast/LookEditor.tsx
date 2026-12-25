import { useEffect, useId, useState } from "react"
import { TriangleAlert } from "lucide-react"
import { BASE_INFO, contrast } from "@/broadcast/looks"
import type { Backdrop, DesignColors, Look } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import MediaField from "./MediaField"

const COLORS: { key: keyof DesignColors; label: string }[] = [
  { key: "accent", label: "Destacado" },
  { key: "blue", label: "Equipo azul" },
  { key: "red", label: "Equipo rojo" },
  { key: "surface", label: "Fondo de tarjetas" },
  { key: "ink", label: "Texto" },
]

const BACKDROPS: { value: Backdrop; label: string }[] = [
  { value: "base", label: "El del estilo" },
  { value: "none", label: "Sin fondo, transparente en OBS" },
  { value: "custom", label: "Tu imagen o video" },
]

/** El selector avisa en cada movimiento: se espera a que se detenga para no redibujar de más. */
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [color, setColor] = useState(value)
  useEffect(() => setColor(value), [value])
  useEffect(() => {
    if (color === value) return
    const id = window.setTimeout(() => onChange(color), 120)
    return () => window.clearTimeout(id)
  }, [color, value, onChange])
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm text-admin-text">
      <input
        type="color"
        value={color}
        onChange={(event) => setColor(event.target.value)}
        className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-admin-border-strong bg-admin-input p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
      />
      {label}
    </label>
  )
}

/** Colores y fondo de un diseño. */
function LookEditor({ look, onChange }: { look: Look; onChange: (look: Look) => void }) {
  const id = useId()
  const original = BASE_INFO[look.base].colors
  const changed = COLORS.some(({ key }) => look.colors[key].toLowerCase() !== original[key].toLowerCase())
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-medium text-admin-text">Colores</legend>
        <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {COLORS.map(({ key, label }) => (
            <ColorField key={key} label={label} value={look.colors[key]} onChange={(value) => onChange({ ...look, colors: { ...look.colors, [key]: value } })} />
          ))}
        </div>
        {contrast(look.colors.ink, look.colors.surface) < 4.5 && (
          <p role="status" className="mt-2 flex items-start gap-2 text-[13px] leading-5 text-admin-warning">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            El texto y el fondo de tarjetas se parecen mucho: costará leer.
          </p>
        )}
        {changed && (
          <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => onChange({ ...look, colors: { ...original } })}>
            Volver a los colores del estilo
          </Button>
        )}
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium text-admin-text">Fondo</legend>
        <RadioGroup value={look.backdrop} onValueChange={(value) => onChange({ ...look, backdrop: value as Backdrop })} className="mt-2 gap-0">
          {BACKDROPS.map((item) => (
            <label key={item.value} htmlFor={`${id}-${item.value}`} className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-admin-text">
              <RadioGroupItem id={`${id}-${item.value}`} value={item.value} />
              {item.label}
            </label>
          ))}
        </RadioGroup>
        {look.backdrop === "custom" && (
          <MediaField
            video
            className="mt-2"
            url={look.backgroundUrl}
            label="fondo"
            hint="1920 x 1080. Imagen de hasta 8 MB o video MP4 o WEBM de hasta 32 MB."
            onChange={(backgroundUrl) => onChange({ ...look, backgroundUrl })}
          />
        )}
      </fieldset>
    </div>
  )
}

export default LookEditor
