import { createContext, useContext, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { BASE_INFO, contrast, knownBase, mix, textOn, type Layout } from "@/broadcast/looks"
import { isVideoUrl, type DeskTeam, type HeroCard, type Look, type Side } from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { useFrame } from "./marco"
import "./overlay.css"

const FONTS =
  "https://fonts.googleapis.com/css2?family=Archivo:wght@500;650;800&family=Chakra+Petch:wght@600;700&family=Zilla+Slab:wght@600;700&family=Barlow+Condensed:ital,wght@1,700;1,800&family=Cinzel:wght@700;900&family=Bangers&family=Lilita+One&family=Playfair+Display+SC:wght@900&family=Big+Shoulders+Display:wght@900&family=Exo+2:wght@800&family=Marcellus+SC&family=Unbounded:wght@800&family=Kaushan+Script&display=swap"

/** Letras de la transmisión: solo se piden donde se dibuja una pantalla. */
const loadFonts = () => {
  if (document.querySelector(`link[href="${FONTS}"]`)) return
  const link = document.createElement("link")
  link.rel = "stylesheet"
  link.crossOrigin = "anonymous"
  link.href = FONTS
  document.head.append(link)
}

/** Variables de color del diseño. El texto de cada bloque se elige para que siempre se lea. */
const paint = ({ surface, ink, accent, blue, red }: Look["colors"]) => {
  const accentText = contrast(accent, surface) >= 3 ? accent : ink
  return {
  "--su": surface,
  "--su-a": mix(surface, ink, 0.05),
  "--su2": mix(surface, ink, 0.13),
  "--li": mix(surface, ink, 0.24),
  "--tx": ink,
  "--mu": mix(ink, surface, 0.3),
  "--ac": accent,
  "--ac-tx": accentText,
  "--ac-1": mix(accentText, ink, 0.5),
  "--ac-2": mix(accentText, surface, 0.14),
  "--on-ac": textOn(accent),
  "--az": blue,
  "--on-az": textOn(blue),
  "--ro": red,
  "--on-ro": textOn(red),
  // Partida ganada, sobre la placa de cada equipo.
  "--gana-blue": contrast(accent, blue) >= 2 ? accent : textOn(blue),
  "--gana-red": contrast(accent, red) >= 2 ? accent : textOn(red),
  }
}

const LayoutContext = createContext<Layout>(BASE_INFO.altiplano.layout)
/** Cómo acomoda sus piezas el estilo de esta pantalla. */
export const useLayout = () => useContext(LayoutContext)

const SPECKS = Array.from({ length: 18 }, (_, i) => ({
  "--x": `${(i * 37 + 9) % 100}%`,
  "--y": `${(i * 53 + 17) % 100}%`,
  "--z": 0.5 + ((i * 7) % 10) / 10,
  "--t": `${11 + ((i * 5) % 9)}s`,
  "--d": `${-((i * 31) % 20)}s`,
}))

/** Polvo, brasas, burbujas o estrellas, según el estilo. Solo mueve posición y opacidad: OBS lo dibuja sin esfuerzo. */
const Particulas = () => (
  <div aria-hidden className="ov-polvo">
    {SPECKS.map((style, i) => <i key={i} style={style as CSSProperties} />)}
  </div>
)

function Fondo({ look, calm, still }: { look: Look; calm: boolean; still: boolean }) {
  if (look.backdrop === "none") return null
  const url = look.backdrop === "custom" ? look.backgroundUrl : BASE_INFO[look.base].image
  const fill = "absolute inset-0 h-full w-full object-cover"
  return (
    <div className="absolute inset-0" style={{ background: "var(--su)" }}>
      {!url ? null : isVideoUrl(url) ? (
        // En las vistas quietas solo se baja el primer cuadro: en la galería hay muchas a la vez.
        <video key={String(still)} src={still ? `${url}#t=0.1` : url} autoPlay={!still} preload={still ? "metadata" : "auto"} muted loop playsInline className={fill} />
      ) : (
        <img src={url} alt="" className={cn(fill, look.backdrop === "base" && "ov-deriva")} />
      )}
      {calm && look.backdrop === "base" && <div className="ov-calma" />}
      {!still && look.backdrop === "base" && BASE_INFO[look.base].frame && <Particulas />}
    </div>
  )
}

type LienzoProps = {
  look: Look
  /** El marcador va sobre la partida: nunca lleva fondo. */
  transparent?: boolean
  /** Pantalla con texto suelto sobre el fondo: lo suaviza para que se lea. */
  calm?: boolean
  /** Sin animaciones, para miniaturas y capturas. */
  still?: boolean
  children: ReactNode
}

/** Hoja de 1920 x 1080 con los colores, la letra y el fondo del diseño. */
export function Lienzo({ look: given, transparent = false, calm = false, still = false, children }: LienzoProps) {
  const look = { ...given, base: knownBase(given.base) }
  const { frame, layout } = BASE_INFO[look.base]
  const border = useFrame(frame, look.colors)
  useLayoutEffect(loadFonts, [])
  return (
    <div
      className="ov"
      data-estilo={look.base}
      data-fino={frame ? "" : undefined}
      data-quieto={still || undefined}
      style={{
        ...paint(look.colors),
        ...(frame && { "--marco": border ? `url("${border}")` : "none", "--corte": `${frame.slice}%`, "--borde": frame.edge }),
      } as CSSProperties}
    >
      {!transparent && <Fondo look={look} calm={calm} still={still} />}
      <LayoutContext.Provider value={layout}>
        <div className="relative h-full w-full">{children}</div>
      </LayoutContext.Provider>
    </div>
  )
}

type BoxProps = {
  children?: ReactNode
  className?: string
  small?: boolean
  /** Turno en la entrada. Sin él, no se anima. */
  turn?: number
  from?: "izq" | "der"
  style?: CSSProperties
}

const boxOf = (kind: string, { children, className, small, turn, from, style }: BoxProps) => ({
  children,
  "data-de": from,
  className: cn(kind, small && "ov-chica", turn !== undefined && "ov-entra", className),
  style: { ...style, "--n": turn } as CSSProperties,
})

/** Bloque lleno de color. */
export function Placa({ tone = "surface", ...box }: BoxProps & { tone?: Side | "accent" | "surface" }) {
  return <div data-tono={tone} {...boxOf("ov-placa", box)} />
}

/** Superficie para leer. */
export function Panel(box: BoxProps) {
  return <div {...boxOf("ov-panel", box)} />
}

type TextoProps = {
  size: number
  children: ReactNode
  className?: string
  align?: "left" | "center" | "right"
  /** Renglones que puede ocupar. */
  lines?: number
  /** Alto que no puede pasar, en px. */
  height?: number
}

/** Texto que se achica para entrar en su espacio en vez de cortarse. */
export function Texto({ size, children, className, align = "left", lines = 1, height = Infinity }: TextoProps) {
  const box = useRef<HTMLSpanElement>(null)
  const text = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const fit = () => {
      const outer = box.current
      const inner = text.current
      if (!outer || !inner) return
      inner.style.setProperty("--s", String(size))
      if (lines > 1) {
        const over = () =>
          inner.scrollWidth > outer.clientWidth + 1 ||
          inner.offsetHeight > Math.min(height, parseFloat(getComputedStyle(inner).fontSize) * (lines * 1.06 + 0.3))
        inner.style.overflowWrap = ""
        for (let now = size; now > size * 0.4 && over(); now -= 2) inner.style.setProperty("--s", String(now))
        // Una sola palabra muy larga: mejor en dos líneas que cortada.
        if (over()) inner.style.overflowWrap = "anywhere"
        return
      }
      // Los puntos suspensivos son el último recurso: una fracción de píxel de más no los necesita.
      inner.style.textOverflow = "clip"
      const scale = outer.clientWidth / inner.scrollWidth
      if (scale >= 1) return
      let now = Math.max(size * 0.4, Math.floor(size * scale))
      inner.style.setProperty("--s", String(now))
      // El ancho no baja parejo con el tamaño: a veces falta un punto más.
      while (now > size * 0.4 && inner.scrollWidth > outer.clientWidth) inner.style.setProperty("--s", String(--now))
      if (inner.scrollWidth > outer.clientWidth) inner.style.textOverflow = "ellipsis"
    }
    fit()
    // Su caja puede cambiar sola, por ejemplo al aparecer el panel del MVP.
    const observer = new ResizeObserver(fit)
    if (box.current) observer.observe(box.current)
    // La letra puede llegar después: su ancho cambia.
    let alive = true
    document.fonts.ready.then(() => alive && fit())
    document.fonts.addEventListener("loadingdone", fit)
    return () => {
      alive = false
      observer.disconnect()
      document.fonts.removeEventListener("loadingdone", fit)
    }
  }, [size, children, lines, height])

  return (
    <span ref={box} className={cn("block min-w-0 overflow-hidden", className)} style={{ textAlign: align }}>
      <span ref={text} className={cn("ov-t inline-block max-w-full py-[0.12em] align-top", lines > 1 ? "leading-[1.06] [text-wrap:balance]" : "overflow-hidden whitespace-nowrap")} style={{ "--s": size } as CSSProperties}>
        {children}
      </span>
    </span>
  )
}

type EscudoProps = { team: Pick<DeskTeam, "name" | "logoUrl">; size: number; className?: string; /** Sin escudo, muestra la inicial en vez de nada. */ initial?: boolean }

export function Escudo({ team, size, className, initial = false }: EscudoProps) {
  if (!team.logoUrl) {
    if (!initial || !team.name) return null
    return (
      <span className={cn("ov-marco grid shrink-0 place-items-center", className)} style={{ width: size, height: size, color: "var(--tx)" }}>
        <span className="ov-t" style={{ "--s": size * 0.6 } as CSSProperties}>{[...team.name][0]}</span>
      </span>
    )
  }
  return (
    <img src={team.logoUrl} alt="" className={cn("ov-marco shrink-0 object-cover", className)} style={{ width: size, height: size }} />
  )
}

export function IconoHeroe({ hero, size, off = false }: { hero?: HeroCard; size: number; off?: boolean }) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden", !hero && "ov-marco")} style={{ width: size, height: size }}>
      {hero && (
        <img src={hero.iconUrl} alt="" className="h-full w-full object-cover" style={off ? { filter: "grayscale(1) brightness(0.65)" } : undefined} />
      )}
      {hero && off && (
        <span
          className="absolute left-1/2 top-1/2 h-[5px] w-[140%]"
          style={{ background: "#fff", transform: "translate(-50%, -50%) rotate(-45deg)" }}
        />
      )}
    </span>
  )
}
