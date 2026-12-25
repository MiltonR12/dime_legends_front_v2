import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

type Props = {
  icon: LucideIcon
  title: string
  text?: ReactNode
  action?: ReactNode
}

function EmptyState({ icon: Icon, title, text, action }: Props) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <Icon className="h-6 w-6 text-admin-muted" aria-hidden />
      <p className="mt-3 text-sm font-medium text-admin-text">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm leading-5 text-admin-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export default EmptyState
