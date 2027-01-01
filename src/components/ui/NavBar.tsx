import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion"
import { useAuth, useLogout } from "@/hooks/auth"
import { cn } from "@/lib/utils"
import { ChevronDown, LayoutDashboard, LogOut, Menu, Trophy, User } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./sheet"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import CampanaAvisos from "@/components/torneo/CampanaAvisos"
import logo from "@/assets/imgs/logos/logo.webp"

const ENLACES = [
  { to: "/torneos", label: "Torneos", rutas: ["/torneos", "/torneo"] },
  { to: "/sobre-nosotros", label: "Nosotros", rutas: ["/sobre-nosotros"] },
  { to: "/contacto", label: "Contacto", rutas: ["/contacto"] },
]

const ENLACE_ADMIN = { to: "/admin", label: "Mi panel", rutas: ["/admin"] }

function NavBar() {
  const { pathname } = useLocation()
  const { user, isAuthenticated } = useAuth()
  const logout = useLogout()
  const [conFondo, setConFondo] = useState(false)
  const [oculta, setOculta] = useState(false)
  const [menuAbierto, setMenuAbierto] = useState(false)

  const { scrollY, scrollYProgress } = useScroll()
  const avance = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 })

  useMotionValueEvent(scrollY, "change", (y) => {
    const previo = scrollY.getPrevious() ?? 0
    setConFondo(y > 24)
    // Se esconde al bajar y vuelve en cuanto el usuario sube un poco
    if (y < 200 || y < previo - 2) setOculta(false)
    else if (y > previo + 2) setOculta(true)
  })

  useEffect(() => {
    setMenuAbierto(false)
    setOculta(false)
  }, [pathname])

  const enlaces = isAuthenticated ? [...ENLACES, ENLACE_ADMIN] : ENLACES
  const activa = (rutas: string[]) => rutas.some((r) => pathname === r || pathname.startsWith(`${r}/`))
  const iniciales = `${user?.firstName?.charAt(0) ?? ""}${user?.lastName?.charAt(0) ?? ""}`

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      animate={{ y: oculta && !menuAbierto ? "-110%" : "0%" }}
      transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }}
      onFocusCapture={() => setOculta(false)}
    >
      <div className={cn("transition-colors duration-300", conFondo ? "bg-noche-950" : "bg-transparent")}>
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3" aria-label="Dime Legends, ir al inicio">
            <img src={logo} alt="" className="h-12 w-12 object-contain" />
            <span className="font-display text-2xl font-black uppercase leading-none">Dime Legends</span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center lg:flex">
            {enlaces.map(({ to, label, rutas }) => {
              const esActiva = activa(rutas)
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={esActiva ? "page" : undefined}
                  className={cn(
                    "relative px-4 py-3 font-semibold transition-colors duration-150",
                    esActiva ? "text-noche-950" : "text-noche-100 hover:text-maiz-500",
                  )}
                >
                  {esActiva && (
                    <motion.span
                      layoutId="nav-activa"
                      className="escalon escalon-sm absolute inset-x-1 inset-y-1.5 bg-maiz-500"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated && <CampanaAvisos />}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="foco escalon escalon-sm flex min-h-11 items-center gap-2 bg-noche-800 px-3 hover:bg-noche-700">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.image || undefined} alt="" />
                    <AvatarFallback className="bg-aji-600 text-sm font-bold text-white">{iniciales}</AvatarFallback>
                  </Avatar>
                  <span className="hidden font-semibold sm:inline">{user?.firstName}</span>
                  <ChevronDown className="h-4 w-4 text-noche-300" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 rounded-none border-2 border-noche-700 bg-noche-900 p-2 text-sal">
                  <div className="px-2 py-1.5">
                    <p className="font-semibold">{user?.firstName} {user?.lastName}</p>
                    <p className="truncate text-sm text-noche-300">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator className="bg-noche-700" />
                  <DropdownMenuItem asChild className="cursor-pointer rounded-none py-2.5 focus:bg-noche-700 focus:text-sal">
                    <Link to="/perfil" className="flex items-center gap-2"><User className="h-4 w-4 text-maiz-500" /> Mi perfil</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer rounded-none py-2.5 focus:bg-noche-700 focus:text-sal">
                    <Link to="/admin" className="flex items-center gap-2"><LayoutDashboard className="h-4 w-4 text-maiz-500" /> Mi panel</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer rounded-none py-2.5 focus:bg-noche-700 focus:text-sal">
                    <Link to="/admin/organizador" className="flex items-center gap-2"><Trophy className="h-4 w-4 text-maiz-500" /> Perfil de organizador</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-noche-700" />
                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="flex cursor-pointer items-center gap-2 rounded-none py-2.5 text-aji-300 focus:bg-noche-700 focus:text-aji-300"
                  >
                    <LogOut className="h-4 w-4" /> Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Link to="/login" className="px-4 py-3 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500">
                  Iniciar sesión
                </Link>
                <Link to="/register" className="btn btn-aji escalon !min-h-11 !px-5 !py-2">Crear cuenta</Link>
              </div>
            )}

            <Sheet open={menuAbierto} onOpenChange={setMenuAbierto}>
              <SheetTrigger aria-label="Abrir menú" className="foco escalon escalon-sm flex h-11 w-11 items-center justify-center bg-noche-800 lg:hidden">
                <Menu className="h-6 w-6" />
              </SheetTrigger>
              <SheetContent side="right" className="flex w-full flex-col border-0 bg-noche-950 p-6 text-sal sm:max-w-none">
                <SheetHeader className="text-left">
                  <SheetTitle className="font-display text-2xl font-black uppercase text-sal">Dime Legends</SheetTitle>
                </SheetHeader>
                <nav aria-label="Menú" className="mt-6 flex flex-col">
                  {[...enlaces, ...(isAuthenticated ? [{ to: "/perfil", label: "Mi perfil", rutas: ["/perfil"] }] : [])].map(
                    ({ to, label, rutas }, i) => (
                      <motion.div
                        key={to}
                        initial={{ opacity: 0, x: 60 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.12 + i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Link
                          to={to}
                          onClick={() => setMenuAbierto(false)}
                          aria-current={activa(rutas) ? "page" : undefined}
                          className={cn("titular block py-3 text-6xl", activa(rutas) ? "text-aji-500" : "text-sal")}
                        >
                          {label}
                        </Link>
                      </motion.div>
                    ),
                  )}
                </nav>
                <div className="mt-auto flex flex-col gap-3">
                  {isAuthenticated ? (
                    <button
                      type="button"
                      className="btn btn-borde escalon"
                      onClick={() => {
                        setMenuAbierto(false)
                        logout()
                      }}
                    >
                      <LogOut className="h-5 w-5" /> Cerrar sesión
                    </button>
                  ) : (
                    <>
                      <Link to="/register" className="btn btn-aji escalon">Crear cuenta</Link>
                      <Link to="/login" className="btn btn-borde escalon">Iniciar sesión</Link>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
        <motion.div
          aria-hidden
          className={cn("h-[3px] origin-left bg-aji-500 transition-opacity", conFondo ? "opacity-100" : "opacity-0")}
          style={{ scaleX: avance }}
        />
      </div>
    </motion.header>
  )
}

export default NavBar
