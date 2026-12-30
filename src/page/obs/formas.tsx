import type { CSSProperties, ReactNode } from "react"
import type { HeroCard, Side } from "@/broadcast/types"
import { cn } from "@/lib/utils"
import { useLayout } from "./Lienzo"
import "./formas.css"

export const sideColor = (side: Side) => (side === "blue" ? "var(--az)" : "var(--ro)")

/** Cuánto más ancho que alto es un ban en los estilos con bans apaisados. */
const WIDE = 1.32

type BanProps = { hero?: HeroCard; side: Side; size: number }

/** Personaje baneado, con la forma del estilo. El gris es claro a propósito: tiene que reconocerse desde lejos. */
export function Ban({ hero, side, size }: BanProps) {
  const wide = useLayout().bans === "anchos"
  return (
    <span className="ov-ban" data-lado={side} style={{ width: Math.round(size * (wide ? WIDE : 1)), height: size, margin: wide ? "0 -5px" : undefined, "--v": sideColor(side) } as CSSProperties}>
      <span className={cn("ov-ban-dentro", !hero && "ov-vacio")}>
        {hero && (
          <>
            {/* El icono del juego es solo la cara, y cortado con otra forma no se reconoce. */}
            <img src={hero.portraitUrl} alt="" />
            <i />
          </>
        )}
      </span>
    </span>
  )
}

type SiluetaProps = { side: Side; className?: string; style?: CSSProperties; children: ReactNode }

/** Recorte de un personaje elegido, con la forma del estilo y el filo del color de su equipo. */
export function Silueta({ side, className, style, children }: SiluetaProps) {
  return (
    <div className={cn("ov-silueta", className)} data-lado={side} style={{ ...style, "--v": sideColor(side) } as CSSProperties}>
      <div className="ov-silueta-dentro">{children}</div>
    </div>
  )
}
