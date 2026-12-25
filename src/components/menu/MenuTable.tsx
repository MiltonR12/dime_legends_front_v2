import type { ReactNode } from "react"
import { MoreHorizontal, Pencil, Trash2, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Props = {
  /** De qué fila es el menú, para lectores de pantalla. */
  label?: string
  onEdit?: () => void
  onDelete?: () => void
  options?: {
    onClick: () => void
    text: ReactNode
    icon?: LucideIcon
  }[]
}

function MenuTable({ label = "esta fila", onEdit, onDelete, options = [] }: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Acciones de ${label}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {onEdit && (
          <DropdownMenuItem onSelect={onEdit}>
            <Pencil /> Editar
          </DropdownMenuItem>
        )}
        {options.map(({ onClick, text, icon: Icon }, index) => (
          <DropdownMenuItem key={index} onSelect={onClick}>
            {Icon && <Icon />}
            {text}
          </DropdownMenuItem>
        ))}
        {onDelete && (
          <>
            {(onEdit || options.length > 0) && <DropdownMenuSeparator />}
            <DropdownMenuItem onSelect={onDelete} className="text-admin-danger focus:bg-admin-danger/10 focus:text-admin-danger [&>svg]:text-admin-danger">
              <Trash2 /> Eliminar
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default MenuTable
