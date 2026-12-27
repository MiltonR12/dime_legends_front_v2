import { memo, type ReactNode } from "react"
import type { TDesign } from "@/app/api/design/designApi"
import { useHeroes } from "@/broadcast/feed"
import { BASE_INFO, baseLook } from "@/broadcast/looks"
import { SAMPLE_BATTLES, SAMPLE_DESK } from "@/broadcast/muestra"
import { BASES, type Look, type ScreenId } from "@/broadcast/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Escenario, Pantalla } from "@/page/obs/Pantalla"

/** Paquete de nueve pantallas que se puede elegir: un estilo de la casa o uno guardado. */
export type Choice = { key: string; name: string; note: string; look: Look; design?: TDesign }

export const BASE_CHOICES: Choice[] = BASES.map((base) => ({
  key: base,
  name: BASE_INFO[base].name,
  note: BASE_INFO[base].description,
  look: baseLook(base),
}))

export const choiceOf = (design: TDesign): Choice => ({
  key: design._id,
  name: design.name,
  note: design.mine ? "Tuyo" : `De ${design.author}`,
  look: design.look,
  design,
})

type PreviewProps = { look: Look; screen: ScreenId; className?: string; /** Con las animaciones de entrada. */ moving?: boolean }

/** Pantalla con datos inventados, para ver cómo queda un diseño. */
export const SamplePreview = memo(function SamplePreview({ look, screen, className, moving = false }: PreviewProps) {
  const heroes = useHeroes()
  return (
    // El marcador va sin fondo sobre la partida: el gris hace de partida.
    <div aria-hidden className={cn("pointer-events-none aspect-video overflow-hidden bg-[#4b5a5f]", className)}>
      <Escenario className="h-full w-full">
        <Pantalla still={!moving} screen={screen} design={look} state={SAMPLE_DESK} heroes={heroes.map} battles={SAMPLE_BATTLES} />
      </Escenario>
    </div>
  )
})

/** Las que mejor muestran un diseño. Siempre las mismas, para poder comparar. */
export const COVER: ScreenId = "carga"
const STRIP: ScreenId[] = ["presentacion", "draft", "mvp"]

type Props = {
  choices: Choice[]
  /** El que usa el torneo ahora. */
  used?: string | null
  onOpen: (choice: Choice) => void
  actions?: (choice: Choice) => ReactNode
}

/** Paquetes de diseño. Al tocar uno se abre para verlo completo. */
export function DesignGrid({ choices, used, onOpen, actions }: Props) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-4">
      {choices.map((choice) => {
        const inUse = used === choice.key
        return (
          <li
            key={choice.key}
            className={cn(
              "flex flex-col overflow-hidden rounded-lg border bg-admin-surface [contain-intrinsic-size:auto_290px] [content-visibility:auto]",
              inUse ? "border-admin-accent" : "border-admin-border",
            )}
          >
            <button
              type="button"
              aria-label={`Ver ${choice.name}${inUse ? ", en uso" : ""}`}
              onClick={() => onOpen(choice)}
              className="group block w-full flex-1 text-left transition-colors duration-150 hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"
            >
              <SamplePreview look={choice.look} screen={COVER} />
              <span className="mt-0.5 grid grid-cols-3 gap-0.5">
                {STRIP.map((screen) => <SamplePreview key={screen} look={choice.look} screen={screen} />)}
              </span>
              <span className="block p-3">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-admin-text">{choice.name}</span>
                  {inUse ? <Badge>En uso</Badge> : <span aria-hidden className="text-[13px] text-admin-muted group-hover:text-admin-text">Ver</span>}
                </span>
                <span className="mt-0.5 block truncate text-[13px] leading-5 text-admin-muted">{choice.note}</span>
              </span>
            </button>
            {actions && <div className="flex flex-wrap items-center gap-2 border-t border-admin-border p-3">{actions(choice)}</div>}
          </li>
        )
      })}
    </ul>
  )
}
