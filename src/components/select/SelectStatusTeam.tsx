import { Loader2 } from "lucide-react"
import { useUpdateTeamStatus } from "@/hooks/team"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { TEAM_STATUS } from "@/lib/status"
import { cn } from "@/lib/utils"

interface SelectStatusTeamProps {
  _id: string
  tournament: string
  /** Estado que guarda el servidor. */
  defaultValue: string
  teamName?: string
}

const TONE: Record<string, string> = {
  active: "text-admin-success",
  pending: "text-admin-warning",
  inactive: "text-admin-danger",
}

/** El estado se lee y se cambia en el mismo sitio. */
function SelectStatusTeam({ _id, tournament, defaultValue, teamName }: SelectStatusTeamProps) {
  const { mutate: updateStatus, isPending, variables } = useUpdateTeamStatus()
  const current = isPending && variables ? variables.status : defaultValue

  return (
    <Select value={current} disabled={isPending} onValueChange={(status) => updateStatus({ id: _id, status, tournament })}>
      <SelectTrigger
        aria-label={teamName ? `Estado de ${teamName}` : "Estado del equipo"}
        className={cn("h-9 w-[7.5rem] px-2.5 sm:w-32 text-[13px] md:h-8", TONE[current])}
      >
        <span>
        <span className="flex items-center gap-2">
          {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
          {TEAM_STATUS[current]?.label ?? "Sin estado"}
        </span>
        </span>
      </SelectTrigger>
      <SelectContent>
        {Object.entries(TEAM_STATUS).map(([value, { label }]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default SelectStatusTeam
