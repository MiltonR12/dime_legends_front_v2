import { useDeferredValue, useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { SCREEN_LABEL, SCREENS, type Look } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { COVER, SamplePreview } from "./DesignGallery"

const EVERY = 4000

/** Las nueve pantallas de un diseño, una por una, como una presentación. */
function DesignSlides({ look, compact = false }: { look: Look; /** Deja sitio para el editor. */ compact?: boolean }) {
  // Empieza en la misma que se ve en la galería.
  const [index, setIndex] = useState(SCREENS.indexOf(COVER))
  const [playing, setPlaying] = useState(false)
  const screen = SCREENS[index]
  // Al mover un color, la pantalla grande va primero y las chicas la siguen.
  const later = useDeferredValue(look)

  const go = (next: number) => {
    setPlaying(false)
    setIndex((next + SCREENS.length) % SCREENS.length)
  }

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setIndex((now) => (now + 1) % SCREENS.length), EVERY)
    return () => window.clearInterval(id)
  }, [playing])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
      // Dentro de un campo o de un grupo de opciones, las flechas son suyas.
      if (!step || (event.target instanceof Element && event.target.closest("input, textarea, [role=radio]"))) return
      event.preventDefault()
      setPlaying(false)
      setIndex((now) => (now + step + SCREENS.length) % SCREENS.length)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const arrow = "absolute top-1/2 h-11 w-11 -translate-y-1/2 rounded-full border-transparent bg-admin-bg/80 text-admin-text hover:bg-admin-bg md:h-11 md:w-11"

  return (
    <section aria-label="Pantallas del diseño" className={cn("space-y-3", compact && "max-lg:contents")}>
      <div
        // En el celular queda a la vista mientras se cambian los colores.
        className={cn("relative mx-auto overflow-hidden rounded-md", compact && "max-lg:sticky max-lg:-top-5 max-lg:z-10")}
        // Nunca más alta que el espacio que deja el diálogo.
        style={{ maxWidth: `calc((100dvh - ${compact ? 23 : 25}rem) * 16 / 9)` }}
      >
        {/* La clave repite la entrada al cambiar de pantalla o de estilo, no al mover un color. */}
        <SamplePreview key={`${screen}-${look.base}`} moving look={look} screen={screen} />
        <Button type="button" variant="outline" size="icon" aria-label="Pantalla anterior" className={cn(arrow, "left-3")} onClick={() => go(index - 1)}>
          <ChevronLeft />
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label="Pantalla siguiente" className={cn(arrow, "right-3")} onClick={() => go(index + 1)}>
          <ChevronRight />
        </Button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p aria-live={playing ? "off" : "polite"} className="text-sm font-medium text-admin-text">
          {SCREEN_LABEL[screen]} <span className="font-normal tabular-nums text-admin-muted">{index + 1} de {SCREENS.length}</span>
        </p>
        <Button type="button" size="sm" variant="ghost" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause /> : <Play />}
          {playing ? "Pausar" : "Pasar solas"}
        </Button>
      </div>
      <div role="group" aria-label="Ir a una pantalla" className="sin-barra -mx-1 flex gap-2 overflow-x-auto p-1">
        {SCREENS.map((item, at) => (
          <button
            key={item}
            type="button"
            aria-pressed={at === index}
            onClick={() => go(at)}
            className="group min-w-20 flex-1 text-left focus-visible:outline-none"
          >
            <SamplePreview
              look={later}
              screen={item}
              className="rounded-sm opacity-60 outline outline-2 outline-offset-1 outline-transparent transition-[opacity,outline-color] duration-150 group-hover:opacity-100 group-focus-visible:outline-admin-text group-aria-pressed:opacity-100 group-aria-pressed:outline-admin-accent"
            />
            <span className="mt-1.5 block truncate text-[12px] text-admin-muted group-aria-pressed:text-admin-text">{SCREEN_LABEL[item]}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default DesignSlides
