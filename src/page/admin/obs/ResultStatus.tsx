import { Loader2 } from "lucide-react"
import type { RoomStatus } from "@/app/api/broadcast/games.types"
import { mvpPending, resultPending, type DeskEvent, type DeskState, type ScreenId } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import type { MatchResult } from "./useMatchResult"

const WAITING: Record<RoomStatus, string> = {
  create: "Tu sala todavía no se abrió en el juego.",
  room: "Tu sala espera a los jugadores. Las estadísticas salen solas al terminar la partida.",
  battle: "Se está jugando. Las estadísticas salen solas al terminar la partida.",
  result: "La partida de tu sala terminó.",
  closed: "Tu sala se cerró sin partida. Escribe el resultado o búscala por su ID en Cierre.",
  unknown: "Mobile Legends no responde ahora. Seguimos intentando.",
}

type Props = {
  desk: DeskState
  screen: ScreenId
  result: MatchResult
  /** Ya está en la pestaña Cierre: no hace falta llevarlo. */
  closing: boolean
  onClose: () => void
  send: (event: DeskEvent) => Promise<boolean>
}

/** De dónde salen los datos de Resultado y MVP, y qué falta para verlos. */
function ResultStatus({ desk, screen, result, closing, onClose, send }: Props) {
  if (screen !== "resultado" && screen !== "mvp") return null
  const { room, found, reading, failed } = result
  const toClose = (label: string) => !closing && <Button type="button" size="sm" variant="outline" onClick={onClose}>{label}</Button>

  let text = ""
  let action: React.ReactNode = null
  if (desk.result.gameId) {
    // Se creó otra sala sin pasar a la siguiente: la pantalla sigue con la partida anterior.
    if (room?.status !== "battle" && room?.status !== "result") return null
    text = "En pantalla sigue la partida que ya guardaste."
    action = <Button type="button" size="sm" onClick={() => send({ type: "nextGame" })}>Siguiente partida</Button>
  } else if (failed) {
    text = "Las estadísticas llegaron, pero no se pudieron poner en pantalla."
    action = <Button type="button" size="sm" onClick={result.showAgain}>Reintentar</Button>
  } else if (found && !found.sure) {
    text = "Llegaron las estadísticas. Falta confirmar de qué lado jugó cada equipo."
    action = toClose("Confirmar")
  } else if (desk.result.rows.length) {
    text = "Estas estadísticas ya se ven en pantalla. Falta guardar la partida."
    action = toClose("Revisar y guardar")
  } else if (resultPending(desk) || (screen === "mvp" && mvpPending(desk))) {
    text = reading ? "La partida terminó. Leyendo las estadísticas." : room?.dismissed ? "Quitaste el resultado de esta sala. Pídelo de nuevo, o crea otra sala para la siguiente partida." : room ? WAITING[room.status] : "No hay una sala activa. Busca la partida por su ID o escribe el resultado en Cierre."
    action = room && room.status !== "closed" ? (
      <Button type="button" size="sm" variant="outline" disabled={reading} onClick={() => void result.ask()}>
        {reading && <Loader2 className="animate-spin" />}
        Pedir ahora
      </Button>
    ) : toClose("Ir a Cierre")
  } else {
    return null
  }

  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-admin-border bg-admin-surface px-3 py-2.5">
      <p className="min-w-0 flex-[1_1_12rem] text-[13px] leading-5 text-admin-text">{text}</p>
      {action}
    </div>
  )
}

export default ResultStatus
