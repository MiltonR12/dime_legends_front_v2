import { useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import { dragBox, GROUPS, splitBox, type Box, type Boxes, type Grip, type GroupKey } from "@/broadcast/boxes"
import { cn } from "@/lib/utils"

const GRIPS = [
  ["nw", "-left-2 -top-2 cursor-nwse-resize"],
  ["ne", "-right-2 -top-2 cursor-nesw-resize"],
  ["sw", "-bottom-2 -left-2 cursor-nesw-resize"],
  ["se", "-bottom-2 -right-2 cursor-nwse-resize"],
] as const

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

const percent = ({ x, y, w, h }: Omit<Box, "gap">) => ({ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` })

type Props = {
  src: string
  width: number
  height: number
  boxes: Boxes
  editing: boolean
  active: GroupKey
  onActive: (key: GroupKey) => void
  /** Al soltar, no mientras se arrastra: cada cambio vuelve a leer la captura. */
  onCommit: (key: GroupKey, box: Box) => void
}

/** La captura con los veinte lugares marcados. Al acomodar, cada grupo se arrastra o se estira de las esquinas. */
function DetectBoxes({ src, width, height, boxes, editing, active, onActive, onCommit }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState<{ key: GroupKey; box: Box } | null>(null)

  const grab = (event: ReactPointerEvent<HTMLElement>, key: GroupKey, grip: Grip) => {
    if (event.button !== 0 || !frame.current) return
    event.stopPropagation()
    onActive(key)
    const area = frame.current.getBoundingClientRect()
    const from = { x: event.clientX, y: event.clientY }
    const target = event.currentTarget
    const origin = boxes[key]
    let box = origin
    target.setPointerCapture(event.pointerId)
    const move = (next: PointerEvent) => {
      box = dragBox(origin, grip, (next.clientX - from.x) / area.width, (next.clientY - from.y) / area.height)
      setLive({ key, box })
    }
    const end = () => {
      target.removeEventListener("pointermove", move)
      target.removeEventListener("pointerup", end)
      target.removeEventListener("pointercancel", end)
      setLive(null)
      if (box !== origin) onCommit(key, box)
    }
    target.addEventListener("pointermove", move)
    target.addEventListener("pointerup", end)
    target.addEventListener("pointercancel", end)
  }

  const nudge = (event: KeyboardEvent, key: GroupKey) => {
    const step = ARROWS[event.key]
    if (!step) return
    event.preventDefault()
    onCommit(key, dragBox(boxes[key], event.shiftKey ? "se" : "move", step[0] / width, step[1] / height))
  }

  return (
    <div
      ref={frame}
      className="relative mx-auto overflow-hidden rounded-md border border-admin-border bg-admin-input"
      // Al revisar se achica: la captura y los lugares se ven juntos.
      style={{ aspectRatio: `${width} / ${height}`, maxWidth: `calc(${editing ? 60 : 34}dvh * ${width / height})` }}
    >
      <img src={src} alt="Captura del draft" draggable={false} className="h-full w-full select-none" />
      {GROUPS.map(({ key, side, kind, label }) => {
        const box = live?.key === key ? live.box : boxes[key]
        const color = side === "blue" ? "border-[#7fb0ff]" : "border-[#ff9aa1]"
        return (
          <div key={key} className="contents">
            {splitBox(box, width / height).map((cell, index) => (
              <span key={index} aria-hidden className={cn("pointer-events-none absolute border-2", color, kind === "ban" && "rounded-full")} style={percent(cell)} />
            ))}
            {editing && (
              <div
                role="group"
                tabIndex={0}
                aria-label={`${label}. Las flechas lo mueven; con Mayús cambian su tamaño.`}
                onFocus={() => onActive(key)}
                onKeyDown={(event) => nudge(event, key)}
                onPointerDown={(event) => grab(event, key, "move")}
                className={cn("absolute cursor-move touch-none border border-dashed outline-none focus-visible:ring-2 focus-visible:ring-admin-text", active === key ? "z-10 border-white bg-white/15" : "border-white/60")}
                style={percent(box)}
              >
                {active === key &&
                  GRIPS.map(([grip, place]) => (
                    <span key={grip} onPointerDown={(event) => grab(event, key, grip)} className={cn("absolute h-4 w-4 touch-none rounded-full border-2 border-admin-bg bg-white", place)} />
                  ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default DetectBoxes
