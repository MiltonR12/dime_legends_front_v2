import type { ReactNode } from "react"

type Props = {
  title: string
  description?: ReactNode
  children: ReactNode
}

/** Bloque de un formulario largo: qué es a la izquierda, los campos a la derecha. */
function FormSection({ title, description, children }: Props) {
  return (
    <section className="grid gap-4 border-t border-admin-border py-6 first:border-t-0 first:pt-0 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
      <div>
        <h2 className="text-sm font-semibold leading-6 text-admin-text">{title}</h2>
        {description && <p className="mt-1 text-[13px] leading-5 text-admin-muted">{description}</p>}
      </div>
      <div className="min-w-0 max-w-2xl space-y-5">{children}</div>
    </section>
  )
}

export default FormSection
