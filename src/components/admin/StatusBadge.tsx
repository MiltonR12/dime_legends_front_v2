import { Badge } from "@/components/ui/badge"
import type { Tone } from "@/lib/status"

type Props = {
  status?: { label: string; tone: Tone }
  className?: string
}

/** Punto y texto: el estado nunca depende solo del color. */
function StatusBadge({ status, className }: Props) {
  if (!status) return null
  return (
    <Badge variant={status.tone} className={className}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden />
      {status.label}
    </Badge>
  )
}

export default StatusBadge
