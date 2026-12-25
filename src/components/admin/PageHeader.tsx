import type { ReactNode } from "react"

type Props = {
  title: string
  description?: ReactNode
  /** Una sola acción principal; las demás, en contorno. */
  actions?: ReactNode
}

function PageHeader({ title, description, actions }: Props) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-[1_1_18rem]">
        <h1 className="break-words text-xl font-semibold leading-7 text-admin-text">{title}</h1>
        {description && <p className="mt-0.5 max-w-prose text-sm leading-5 text-admin-muted">{description}</p>}
      </div>
      {actions && <div className="flex max-w-full flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export default PageHeader
