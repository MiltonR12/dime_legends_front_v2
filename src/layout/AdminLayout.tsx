import { Suspense, useEffect, useRef } from "react"
import { Link, Navigate, Outlet, useLocation } from "react-router-dom"
import { Plus } from "lucide-react"
import logo from "@/assets/imgs/logos/logomandar.png"
import { useAuth } from "@/hooks/auth"
import { useMyInvites } from "@/hooks/staff"
import { isOrganizer, isSuperAdmin } from "@/lib/roles"
import { CardUser } from "@/components/card/CardUser"
import PageLoading from "@/components/admin/PageLoading"
import TournamentGate from "@/components/admin/TournamentGate"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import PanelHeader from "./admin/PanelHeader"
import TournamentNav from "./admin/TournamentNav"
import { CREATE_PATH, NAV, canAccess, isHere, openTournament, type NavItem } from "./admin/navigation"

function PanelSidebar({ links, userId, organizer }: { links: NavItem[]; userId: string; organizer: boolean }) {
  const { pathname } = useLocation()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const compact = state === "collapsed" && !isMobile
  const { data: invites = [] } = useMyInvites()

  // En el celular el menú tapa la página: se cierra al elegir un destino.
  useEffect(() => {
    setOpenMobile(false)
  }, [pathname, setOpenMobile])

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 shrink-0 justify-center px-3 py-0">
        <Link
          to="/admin"
          className="flex h-10 items-center gap-2.5 rounded-md px-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <img src={logo} alt="" className="h-7 w-7 shrink-0 object-contain" />
          <span className="truncate text-sm font-semibold text-admin-text group-data-[collapsible=icon]:sr-only">
            Dime Legends
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-1 pb-3">
        {organizer && (
          <div className="px-2 pb-1 pt-1">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-start px-2 md:px-2 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center"
                >
                  <Link to={CREATE_PATH} aria-current={pathname === CREATE_PATH ? "page" : undefined}>
                    <Plus />
                    <span className="group-data-[collapsible=icon]:sr-only">Crear torneo</span>
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" hidden={!compact}>
                Crear torneo
              </TooltipContent>
            </Tooltip>
          </div>
        )}

        <SidebarGroup>
          <SidebarMenu className="gap-0.5">
            {links
              .filter((item) => !item.hidden)
              .map((item) => {
                const here = isHere(pathname, item)
                const waiting = item.to === "/admin" ? invites.length : 0
                const notice = `${waiting} ${waiting === 1 ? "invitación" : "invitaciones"}`
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild tooltip={waiting ? `${item.label}. ${notice}` : item.label} isActive={here} className="relative">
                      <Link to={item.to} aria-current={here ? "page" : undefined}>
                        <item.icon />
                        <span className="group-data-[collapsible=icon]:sr-only">{item.label}</span>
                        {waiting > 0 && (
                          <span className="ml-auto rounded bg-admin-accent/15 px-1.5 text-[11px] font-semibold tabular-nums leading-5 text-admin-accent-text group-data-[collapsible=icon]:absolute group-data-[collapsible=icon]:right-0.5 group-data-[collapsible=icon]:top-0.5 group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:leading-4">
                            <span aria-hidden>{waiting}</span>
                            <span className="sr-only">, {notice}</span>
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
          </SidebarMenu>
        </SidebarGroup>

        <TournamentNav userId={userId} organizer={organizer} />
      </SidebarContent>

      <SidebarFooter className="border-t border-admin-border">
        <CardUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function AdminLayout() {
  const { user, isLoading } = useAuth()
  const { pathname } = useLocation()
  const content = useRef<HTMLDivElement>(null)
  const organizer = isOrganizer(user)
  const superAdmin = isSuperAdmin(user)
  const links = NAV.filter((item) => canAccess(item.access, organizer, superAdmin))

  // El que se desplaza es el contenido, no la ventana: cada sección empieza arriba.
  useEffect(() => {
    content.current?.scrollTo(0, 0)
  }, [pathname])

  if (isLoading) {
    return (
      <div className="admin-theme min-h-svh p-6">
        <PageLoading />
      </div>
    )
  }
  if (!user) return <Navigate to="/" replace />

  const tournament = openTournament(pathname)
  if (!organizer && !tournament && !links.some((item) => isHere(pathname, item))) return <Navigate to="/admin" replace />

  return (
    <SidebarProvider className="admin-theme" defaultOpen={window.innerWidth >= 1024}>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-md bg-admin-primary px-4 py-2 text-sm font-medium text-admin-on-primary focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Saltar al contenido
      </a>
      <PanelSidebar links={links} userId={user._id} organizer={organizer} />
      <SidebarInset>
        <PanelHeader />
        {/* relative: sin él, los campos ocultos de los formularios se salen y estiran la página. */}
        <div ref={content} id="contenido" tabIndex={-1} className="relative min-h-0 flex-1 overflow-y-auto p-4 outline-none md:p-6">
          <Suspense fallback={<PageLoading />}>
            {tournament ? (
              <TournamentGate id={tournament.id} segment={tournament.segment}>
                <Outlet />
              </TournamentGate>
            ) : (
              <Outlet />
            )}
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AdminLayout
