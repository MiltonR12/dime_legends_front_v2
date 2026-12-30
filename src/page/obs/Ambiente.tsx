import type { CSSProperties } from "react"
import type { Base } from "@/broadcast/types"
import "./ambiente.css"

const COUNT = 24

/** Dónde empieza cada partícula, su tamaño y su ritmo. Fijos: todas las pantallas se ven igual. */
const SPECKS = Array.from({ length: COUNT }, (_, i) => ({
  "--x": `${(i * 37 + 9) % 100}%`,
  "--y": `${(i * 53 + 17) % 100}%`,
  "--z": 0.5 + ((i * 7) % 10) / 10,
  "--t": `${11 + ((i * 5) % 9)}s`,
  "--d": `${-((i * 31) % 20)}s`,
}))

/** Cada cuántas partículas va una mariposa. */
const BUTTERFLY = 4

/**
 * Lo que se mueve en el fondo de cada estilo: `b` son las capas de luz, humo o rayos, e `i` las partículas.
 * Va detrás de los paneles y solo mueve posición y opacidad: OBS lo dibuja sin esfuerzo.
 */
export const Ambiente = ({ base }: { base: Base }) => (
  <div aria-hidden className="ov-ambiente">
    <b />
    <b />
    <b />
    {SPECKS.map((style, i) => (
      <i key={i} style={style as CSSProperties} className={base === "jardin" && i % BUTTERFLY === 0 ? "ov-mariposa" : undefined}>
        {base === "jardin" && i % BUTTERFLY === 0 && <em />}
      </i>
    ))}
  </div>
)
