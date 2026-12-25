import { useEffect, useRef, useState } from "react"
import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

type CellProps = {
  value: number
  label: string
  max: number
  min?: number
  /** Guarda el número. Al terminar se muestra lo que diga `value`. */
  onCommit: (value: number) => Promise<boolean> | void
  /** Cifras que se completan con cero, para los segundos. */
  pad?: number
  className?: string
}

/** Pasa a la celda siguiente del mismo grupo, como en una planilla. */
const next = (input: HTMLInputElement, step: 1 | -1) => {
  const cells = [...(input.closest("[data-celdas]")?.querySelectorAll<HTMLInputElement>("input[data-celda]") ?? [])]
  const target = cells[cells.indexOf(input) + step]
  if (target) target.focus()
  else input.blur()
}

/**
 * Número que se escribe encima: al entrar queda seleccionado y se guarda al salir o con Enter.
 * Mientras se escribe no lo cambia nadie más.
 */
export function NumberCell({ value, label, max, min = 0, onCommit, pad = 0, className }: CellProps) {
  const show = (number: number) => String(number).padStart(pad, "0")
  const [text, setText] = useState<string | null>(null)
  // Lo recién escrito, hasta que la mesa responda: evita ver el número viejo un instante.
  const [sent, setSent] = useState<number | null>(null)
  const typed = useRef<string | null>(null)

  const write = (raw: string | null) => {
    typed.current = raw
    setText(raw)
  }

  const commit = async () => {
    const raw = typed.current
    write(null)
    if (raw === null || raw === "") return
    const wanted = Math.max(min, Math.min(max, Number(raw)))
    if (wanted === (sent ?? value)) return
    setSent(wanted)
    await onCommit(wanted)
    setSent(null)
  }

  return (
    <input
      data-celda
      inputMode="numeric"
      autoComplete="off"
      aria-label={label}
      value={text ?? show(sent ?? value)}
      onFocus={(event) => event.target.select()}
      onChange={(event) => write(event.target.value.replace(/\D/g, "").slice(0, String(max).length))}
      onBlur={() => void commit()}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault()
          next(event.currentTarget, event.shiftKey ? -1 : 1)
        } else if (event.key === "Escape" && typed.current !== null) {
          event.stopPropagation()
          write(null)
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault()
          const now = Number(typed.current || (sent ?? value))
          write(String(Math.max(min, Math.min(max, now + (event.key === "ArrowUp" ? 1 : -1)))))
        }
      }}
      className={cn(
        "h-11 w-12 min-w-0 rounded-md border border-admin-border-strong bg-admin-input text-center text-base font-medium tabular-nums text-admin-text transition-colors duration-150 hover:border-admin-muted focus:border-admin-accent focus:outline-none focus:ring-2 focus:ring-admin-accent/40 md:h-10 md:text-sm",
        className,
      )}
    />
  )
}

type StepperProps = CellProps & { size?: "md" | "lg"; onStep?: (step: 1 | -1) => void; /** Nombre de los botones. */ what: string; plusClass?: string }

/** Número con botones de resta y suma a los lados; también se puede escribir. */
export function Stepper({ size = "md", onStep, what, plusClass, className, ...cell }: StepperProps) {
  const { value, min = 0, max, onCommit } = cell
  const step = (by: 1 | -1) => (onStep ? onStep(by) : void onCommit(Math.max(min, Math.min(max, value + by))))
  const button = cn(
    "grid shrink-0 place-items-center text-admin-text transition-colors duration-150 hover:bg-admin-row active:bg-admin-border disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent",
    size === "lg" ? "h-16 w-14 [&_svg]:h-6 [&_svg]:w-6" : "h-11 w-11 md:h-10 md:w-10 [&_svg]:h-4 [&_svg]:w-4",
  )
  return (
    <div className={cn("flex items-stretch overflow-hidden rounded-md border border-admin-border-strong bg-admin-input focus-within:border-admin-accent", className)}>
      <button type="button" className={button} disabled={value <= min} aria-label={`Restar ${what}, va ${value}`} onClick={() => step(-1)}><Minus /></button>
      <NumberCell
        {...cell}
        className={cn("h-auto flex-1 rounded-none border-x border-y-0 border-admin-border md:h-auto", size === "lg" ? "text-3xl font-bold md:text-3xl" : "")}
      />
      <button type="button" className={cn(button, plusClass)} disabled={value >= max} aria-label={`Sumar ${what}, va ${value}`} onClick={() => step(1)}><Plus /></button>
    </div>
  )
}

/** Duración en minutos y segundos, en un solo campo. */
export function DurationField({ seconds, onCommit }: { seconds: number; onCommit: (seconds: number) => Promise<boolean> }) {
  // Se guarda junto: al pasar de minutos a segundos todavía no llegó la respuesta del primero.
  const latest = useRef(seconds)
  useEffect(() => {
    latest.current = seconds
  }, [seconds])
  const put = (value: number) => {
    latest.current = value
    return onCommit(value)
  }
  const cell = "h-full w-12 border-0 bg-transparent focus:ring-0 md:h-full"
  return (
    <div data-celdas className="inline-flex h-11 items-center rounded-md border border-admin-border-strong bg-admin-input focus-within:border-admin-accent focus-within:ring-2 focus-within:ring-admin-accent/40 md:h-10">
      <NumberCell label="Minutos" max={119} value={Math.floor(seconds / 60)} className={cell} onCommit={(minutes) => put(minutes * 60 + (latest.current % 60))} />
      <span aria-hidden className="text-admin-muted">:</span>
      <NumberCell label="Segundos" max={59} pad={2} value={seconds % 60} className={cell} onCommit={(rest) => put(Math.floor(latest.current / 60) * 60 + rest)} />
    </div>
  )
}

type SegmentedProps<T extends string | number> = { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }

/** Pocas opciones, todas a la vista. */
export function Segmented<T extends string | number>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex rounded-md border border-admin-border-strong bg-admin-input p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => option.value !== value && onChange(option.value)}
          className="min-h-10 flex-1 whitespace-nowrap rounded px-3 text-[13px] font-medium text-admin-muted transition-colors duration-150 hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent aria-pressed:bg-admin-row aria-pressed:text-admin-text md:min-h-8"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
