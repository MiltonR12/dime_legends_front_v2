import type { ReactNode } from "react"
import { Radio } from "lucide-react"
import {
  SCREEN_LABEL,
  SCREENS,
  type DeskEvent,
  type DeskState,
  type HeroCard,
  type ScreenBattle,
  type ScreenId,
} from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Escenario, Pantalla } from "@/page/obs/Pantalla"

type Props = {
  desk: DeskState
  heroes: Map<string, HeroCard>
  battles: ScreenBattle[]
  online: boolean
  screen: ScreenId
  onScreen: (screen: ScreenId) => void
  send: (event: DeskEvent) => Promise<boolean>
  /** Aviso debajo de la vista previa. */
  children?: ReactNode
}

/** Vista previa de una pantalla y el botón que la pone al aire. Elegir una no cambia lo que sale en OBS. */
function LivePanel({ desk, heroes, battles, online, screen, onScreen, send, children }: Props) {
  const live = desk.activeOverlay
  const onAir = live === screen
  return (
    <section aria-label="Vista previa" className="space-y-3">
      <div className={cn("overflow-hidden rounded-lg border-2", onAir ? "border-admin-danger-fill" : "border-admin-border")}>
        <div className="flex h-9 items-center justify-between gap-3 bg-admin-surface px-3 text-[13px]">
          <span className="truncate font-medium text-admin-text">
            {SCREEN_LABEL[screen]}
          </span>
          <span className={cn("shrink-0", online ? "text-admin-muted" : "font-medium text-admin-warning")}>
            {!online ? "Sin conexión, reintentando" : live === "nada" ? "Nada al aire" : `Al aire: ${SCREEN_LABEL[live]}`}
          </span>
        </div>
        <div className="aspect-video bg-[#4b5a5f]" aria-hidden>
          <Escenario className="h-full w-full">
            <Pantalla key={screen} still screen={screen} state={desk} heroes={heroes} battles={battles} />
          </Escenario>
        </div>
      </div>
      {children}
      <div role="group" aria-label="Pantallas" className="grid grid-cols-3 gap-2">
        {SCREENS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === screen}
            onClick={() => onScreen(item)}
            className={cn(
              "relative min-h-11 rounded-md border px-1 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent",
              item === screen ? "border-admin-accent bg-admin-accent/10 text-admin-text" : "border-admin-border text-admin-muted hover:bg-admin-row hover:text-admin-text",
            )}
          >
            {SCREEN_LABEL[item]}
            {item === live && (
              <>
                <span aria-hidden className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-admin-danger" />
                <span className="sr-only">, al aire</span>
              </>
            )}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="destructive"
          className="h-12 flex-1 text-base md:h-11"
          disabled={onAir}
          onClick={() => send({ type: "overlay", overlay: screen })}
        >
          <Radio />
          {onAir ? `${SCREEN_LABEL[screen]} está al aire` : `Poner ${SCREEN_LABEL[screen].toLowerCase()} al aire`}
        </Button>
        <Button type="button" variant="outline" className="h-12 md:h-11" disabled={live === "nada"} onClick={() => send({ type: "overlay", overlay: "nada" })}>
          Ocultar
        </Button>
      </div>
    </section>
  )
}

export default LivePanel
