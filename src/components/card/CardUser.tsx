import { Link } from "react-router-dom"
import { ChevronsUpDown, Contact, Home, LogOut, UserRound } from "lucide-react"
import { useAuth, useLogout } from "@/hooks/auth"
import { roleLabel } from "@/lib/roles"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"

export function CardUser() {
  const { isMobile, state } = useSidebar()
  const { user } = useAuth()
  const logout = useLogout()

  if (!user) return null

  const name = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" aria-label={`Tu cuenta: ${name}`} className="data-[state=open]:bg-admin-row">
              <Avatar className="h-8 w-8 rounded-md">
                <AvatarImage src={user.image || undefined} alt="" className="object-cover" />
                <AvatarFallback className="rounded-md">{initials}</AvatarFallback>
              </Avatar>
              <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-medium text-admin-text">{name}</span>
                <span className="truncate text-xs text-admin-muted">{roleLabel(user.role?.name)}</span>
              </span>
              <ChevronsUpDown className="ml-auto text-admin-muted group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isMobile || state === "expanded" ? "top" : "right"}
            align={isMobile || state === "expanded" ? "start" : "end"}
            sideOffset={8}
            className="w-60"
          >
            <DropdownMenuLabel className="truncate font-normal">{user.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/admin/perfil">
                <UserRound /> Mi perfil
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/admin/organizador">
                <Contact /> Página de organizador
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/">
                <Home /> Ir al sitio
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => logout()}>
              <LogOut /> Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
