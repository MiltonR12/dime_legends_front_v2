import { lazy, Suspense, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react"
import { mvpPending, resultPending, type DeskDesign, type ScreenId } from "@/broadcast/types"
import { BASE_INFO, baseLook, knownBase } from "@/broadcast/looks"
import { Carga } from "./Carga"
import { Contando } from "./Contando"
import { Lienzo } from "./Lienzo"
import { Draft, Espera, LlaveCompleta, Marcador, Mvp, Presentacion, Resultado, Serie } from "./Pantallas"
import type { ScreenProps } from "./partes"

// Aspecto anterior a la galería: solo lo usan las mesas que ya existían.
const CLASSIC: Partial<Record<ScreenId, ComponentType<ScreenProps>>> = {
  presentacion: lazy(() => import("./clasico/PresentacionScreen").then((file) => ({ default: file.PresentacionScreen }))),
  draft: lazy(() => import("./clasico/DraftScreen").then((file) => ({ default: file.DraftScreen }))),
  marcador: lazy(() => import("./clasico/MarcadorScreen").then((file) => ({ default: file.MarcadorScreen }))),
  resultado: lazy(() => import("./clasico/ResultadoScreen").then((file) => ({ default: file.ResultadoScreen }))),
}

const SCREEN: Record<ScreenId, ComponentType<ScreenProps>> = {
  espera: Espera,
  presentacion: Presentacion,
  draft: Draft,
  carga: Carga,
  marcador: Marcador,
  resultado: Resultado,
  mvp: Mvp,
  serie: Serie,
  llave: LlaveCompleta,
}

const CALM: ReadonlySet<ScreenId> = new Set(["llave", "resultado", "mvp"])
/** Los estilos con marco tienen fondos más cargados: también hay que suavizarlos aquí. */
const CALM_FRAMED: ReadonlySet<ScreenId> = new Set(["espera", "serie"])

type Props = ScreenProps & {
  screen: ScreenId
  /** Otro diseño que el guardado, para verlo antes de usarlo. */
  design?: Omit<DeskDesign, "from">
  still?: boolean
}

/** Una pantalla de la transmisión, de 1920 x 1080. La usan OBS, la vista previa y la galería. */
export function Pantalla({ screen, design, still, ...props }: Props) {
  // Un servidor sin actualizar todavía no manda el diseño de una pantalla nueva: usa el del draft.
  const { designs } = props.state
  const { base, ...look } = design ?? designs[screen] ?? (designs.draft.base === "clasico" ? baseLook("altiplano") : designs.draft)
  // Al terminar la partida el juego tarda en dar las estadísticas: mientras tanto va la espera animada.
  const waiting = (screen === "resultado" && resultPending(props.state)) || (screen === "mvp" && mvpPending(props.state))
  const Classic = CLASSIC[screen]
  if (base === "clasico" && Classic && !waiting) return <Suspense fallback={null}><Classic {...props} /></Suspense>
  const Screen = SCREEN[screen]
  const shown = base === "clasico" ? "altiplano" : knownBase(base)
  const calm = CALM.has(screen) || (CALM_FRAMED.has(screen) && BASE_INFO[shown].frame !== undefined)
  return (
    <Lienzo look={{ ...look, base: shown }} presentation={screen === "presentacion"} transparent={screen === "marcador"} calm={calm} still={still}>
      {waiting ? <Contando {...props} mvp={screen === "mvp"} /> : <Screen {...props} />}
    </Lienzo>
  )
}

type EscenarioProps = { children: ReactNode; className?: string; width?: number; height?: number }

/** Escala la hoja al espacio que haya, sin deformarla. */
export function Escenario({ children, className, width = 1920, height = 1080 }: EscenarioProps) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const node = box.current
    if (!node) return
    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const scale = Math.min(size.width / width, size.height / height)
  return (
    <div ref={box} className={className} style={{ position: "relative", overflow: "hidden" }}>
      {scale > 0 && (
        <div
          style={{
            position: "absolute",
            left: (size.width - width * scale) / 2,
            top: (size.height - height * scale) / 2,
            width,
            height,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
