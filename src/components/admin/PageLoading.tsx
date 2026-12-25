import { Skeleton } from "@/components/ui/skeleton"

/** Hueco con la forma de una página del panel mientras llega. */
function PageLoading() {
  return (
    <div role="status" aria-label="Cargando" className="mx-auto w-full max-w-6xl space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

export default PageLoading
