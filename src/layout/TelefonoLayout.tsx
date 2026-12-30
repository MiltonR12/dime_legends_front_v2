import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/hooks/auth"
import { faltaTelefono, pedirTelefono } from "@/lib/telefono"

/** Quien ya entró pero no dio su teléfono termina primero su registro. Los visitantes pasan. */
function TelefonoLayout() {
  const { user } = useAuth()
  const { pathname, search } = useLocation()

  if (user && faltaTelefono(user)) return <Navigate to={pedirTelefono(`${pathname}${search}`)} replace />
  return <Outlet />
}

export default TelefonoLayout
