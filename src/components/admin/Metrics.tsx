import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export type Metric = {
  label: string
  value: number
  /** Resalta la cifra cuando pide una acción. */
  attention?: boolean
}

/** Cifras de la página en una sola tira, para no quitarle sitio a la tabla. */
function Metrics({ items, loading = false, error = false }: { items: Metric[]; loading?: boolean; error?: boolean }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-admin-border bg-admin-border",
        items.length === 3 ? "sm:grid-cols-3" : "lg:grid-cols-4"
      )}
    >
      {items.map(({ label, value, attention }) => (
        <div key={label} className="flex flex-col-reverse justify-end gap-0.5 bg-admin-surface px-4 py-3 last:odd:max-sm:col-span-2">
          <dt className="text-[13px] leading-5 text-admin-muted">{label}</dt>
          <dd className={cn("font-semibold tabular-nums leading-7", error ? "text-sm" : "text-xl", attention && value > 0 ? "text-admin-warning" : "text-admin-text")}>
            {loading ? <Skeleton className="my-1 h-5 w-10" /> : error ? <span className="font-normal text-admin-muted">Sin dato</span> : value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default Metrics
