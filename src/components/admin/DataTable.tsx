import { Fragment, type ReactNode } from "react"
import type { CellContext, ColumnDefTemplate, HeaderContext, Row, Table } from "@tanstack/react-table"
import { TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import EmptyState from "./EmptyState"

type Props<T> = {
  table: Table<T>
  /** Nombre de la tabla para lectores de pantalla. */
  label: string
  toolbar?: ReactNode
  footer?: ReactNode
  loading?: boolean
  error?: boolean
  onRetry?: () => void
  empty: ReactNode
  /** Clases por columna, para esconder en el celular lo que no urge. */
  columnClass?: Record<string, string>
  renderDetail?: (row: Row<T>) => ReactNode
}

/**
 * Llama a la celda como función. `flexRender` la montaría como componente y, al definirse las
 * columnas dentro de cada página, todas las celdas se volverían a crear en cada render (y perderían el foco).
 * Por eso una celda no puede usar hooks directamente: van en un componente aparte.
 */
const render = <C extends object>(template: ColumnDefTemplate<C> | undefined, context: C): ReactNode =>
  typeof template === "function" ? template(context) : template

/** Tabla del panel: carga, error, vacío y filas con la misma forma en todas las páginas. */
function DataTable<T>({
  table,
  label,
  toolbar,
  footer,
  loading = false,
  error = false,
  onRetry,
  empty,
  columnClass = {},
  renderDetail,
}: Props<T>) {
  const rows = table.getRowModel().rows
  const columns = table.getVisibleLeafColumns()

  return (
    <section aria-label={label} className="overflow-hidden rounded-lg border border-admin-border bg-admin-surface">
      {toolbar && <div className="flex flex-col gap-2 border-b border-admin-border p-3 sm:flex-row sm:items-center">{toolbar}</div>}

      {error ? (
        <EmptyState
          icon={TriangleAlert}
          title="No se pudo cargar la lista"
          text="Revisa tu conexión y vuelve a intentarlo."
          action={
            onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                Reintentar
              </Button>
            )
          }
        />
      ) : !loading && rows.length === 0 ? (
        empty
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-sm text-admin-text" aria-busy={loading}>
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id} className="border-b border-admin-border">
                  {group.headers.map((header) => (
                    <th
                      key={header.id}
                      scope="col"
                      className={cn("whitespace-nowrap px-2 py-2.5 text-xs first:pl-3 last:pr-2 sm:px-4 sm:first:pl-4 sm:last:pr-4 font-medium text-admin-muted", columnClass[header.column.id])}
                    >
                      {header.isPlaceholder ? null : render<HeaderContext<T, unknown>>(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {loading
                ? [0, 1, 2, 3, 4].map((n) => (
                    <tr key={n} className="border-b border-admin-border last:border-0">
                      {columns.map((column) => (
                        <td key={column.id} className={cn("px-2 py-3.5 first:pl-3 last:pr-2 sm:px-4 sm:first:pl-4 sm:last:pr-4", columnClass[column.id])}>
                          <Skeleton className="h-4 w-full max-w-28" />
                        </td>
                      ))}
                    </tr>
                  ))
                : rows.map((row) => {
                    const detail = renderDetail?.(row)
                    return (
                      <Fragment key={row.id}>
                        <tr
                          className={cn(
                            "border-b border-admin-border transition-colors duration-100 last:border-0 hover:bg-admin-row/40",
                            detail && "border-b-0 bg-admin-row/40"
                          )}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <td key={cell.id} className={cn("px-2 py-2.5 first:pl-3 last:pr-2 sm:px-4 sm:first:pl-4 sm:last:pr-4", columnClass[cell.column.id])}>
                              {render<CellContext<T, unknown>>(cell.column.columnDef.cell, cell.getContext())}
                            </td>
                          ))}
                        </tr>
                        {detail && (
                          <tr className="border-b border-admin-border bg-admin-row/40 last:border-0">
                            <td colSpan={columns.length} className="px-4 pb-4 pt-1">
                              {detail}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
            </tbody>
          </table>
        </div>
      )}

      {footer && <div className="border-t border-admin-border px-4 py-3">{footer}</div>}
    </section>
  )
}

export default DataTable
