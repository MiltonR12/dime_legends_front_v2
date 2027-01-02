import { Coins, PawPrint, Shield, Sparkles, Swords, UserPlus, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Un ícono y un color por rol, como lo piensan los jugadores: oro con monedas, experiencia con espadas,
 * medio con magia, jungla con garra de bestia y roam con escudo. Íconos propios, no el arte del juego.
 * Siempre van con el nombre del rol al lado.
 */
const ICONOS: Record<string, { icono: LucideIcon; color: string; fondo: string }> = {
  gold: { icono: Coins, color: "text-amber-300", fondo: "bg-amber-400/15" },
  exp: { icono: Swords, color: "text-orange-400", fondo: "bg-orange-500/15" },
  mid: { icono: Sparkles, color: "text-violet-300", fondo: "bg-violet-500/15" },
  jungle: { icono: PawPrint, color: "text-emerald-300", fondo: "bg-emerald-500/15" },
  roam: { icono: Shield, color: "text-sky-300", fondo: "bg-sky-500/15" },
  sub: { icono: UserPlus, color: "text-noche-100", fondo: "bg-noche-700" },
}

type Props = {
  rol: string
  /** Con el círculo de color detrás; sin él, solo el trazo. */
  conFondo?: boolean
  className?: string
}

function IconoRol({ rol, conFondo = false, className }: Props) {
  const item = ICONOS[rol] ?? ICONOS.sub
  const Icono = item.icono
  if (!conFondo) return <Icono aria-hidden className={cn("h-5 w-5 shrink-0", item.color, className)} />
  return (
    <span aria-hidden className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", item.fondo, className)}>
      <Icono className={cn("h-5 w-5", item.color)} />
    </span>
  )
}

export default IconoRol
