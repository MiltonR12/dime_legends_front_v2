import { memo, useEffect, useRef, useState, type ReactNode } from "react"
import type { TDesign } from "@/app/api/design/designApi"
import { useHeroes } from "@/broadcast/feed"
import { BASE_INFO, baseLook } from "@/broadcast/looks"
import { SAMPLE_BATTLES, SAMPLE_DESK } from "@/broadcast/muestra"
import { BASES, type Look, type ScreenId } from "@/broadcast/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Escenario, Pantalla } from "@/page/obs/Pantalla"
import { Quieto } from "@/page/obs/partes"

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

const VIEWS = import.meta.glob<string>("@/assets/transmision/vistas/*.webp", { eager: true, query: "?url", import: "default" })

/**
 * Captura de la portada y la tira de un estilo de la casa. Dibujar en vivo los catorce son 56 pantallas
 * de 1920 x 1080 y congela la página. Si cambia un estilo hay que volver a capturarlo; sin captura, se dibuja.
 */
const viewOf = ({ design, look }: Choice) =>
  design ? undefined : Object.entries(VIEWS).find(([path]) => path.endsWith(`/${look.base}.webp`))?.[1]

const turns: (() => void)[] = []
let turning = false

/** Una pantalla por turno: varias a la vez no dejan responder a la página. */
const nextTurn = () => {
  const job = turns.shift()
  turning = job !== undefined
  if (!job) return
  job()
  window.setTimeout(nextTurn, 30)
}

/** Falso hasta que la caja está a la vista y le toca su turno. */
function useTurn<T extends Element>() {
  const box = useRef<T>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const node = box.current
    if (!node) return
    const job = () => setReady(true)
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      turns.push(job)
      if (turning) return
      turning = true
      window.setTimeout(nextTurn, 0)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      const at = turns.indexOf(job)
      if (at >= 0) turns.splice(at, 1)
    }
  }, [])
  return { box, ready }
}

type PreviewProps = { look: Look; screen: ScreenId; className?: string; /** Con las animaciones de entrada. */ moving?: boolean }

/** Pantalla con datos inventados, para ver cómo queda un diseño. */
export const SamplePreview = memo(function SamplePreview({ look, screen, className, moving = false }: PreviewProps) {
  const heroes = useHeroes()
  const { box, ready } = useTurn<HTMLDivElement>()
  return (
    // El marcador va sin fondo sobre la partida: el gris hace de partida.
    <div ref={box} aria-hidden className={cn("pointer-events-none aspect-video overflow-hidden bg-[#4b5a5f]", className)}>
      {(moving || ready) && (
        <Quieto.Provider value={!moving}>
          <Escenario className="h-full w-full">
            <Pantalla still={!moving} screen={screen} design={look} state={SAMPLE_DESK} heroes={heroes.map} battles={SAMPLE_BATTLES} />
          </Escenario>
        </Quieto.Provider>
      )}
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
        const view = viewOf(choice)
        return (
          <li
            key={choice.key}
            className={cn(
              "flex flex-col overflow-hidden rounded-lg border bg-admin-surface",
              inUse ? "border-admin-accent" : "border-admin-border",
            )}
          >
            <button
              type="button"
              aria-label={`Ver ${choice.name}${inUse ? ", en uso" : ""}`}
              onClick={() => onOpen(choice)}
              className="group block w-full flex-1 text-left transition-colors duration-150 hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"
            >
              {view ? (
                <img src={view} alt="" width={720} height={544} loading="lazy" decoding="async" className="block h-auto w-full" />
              ) : (
                <>
                  <SamplePreview look={choice.look} screen={COVER} />
                  <span className="mt-0.5 grid grid-cols-3 gap-0.5">
                    {STRIP.map((screen) => <SamplePreview key={screen} look={choice.look} screen={screen} />)}
                  </span>
                </>
              )}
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
