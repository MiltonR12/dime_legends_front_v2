import { useAuth } from '@/hooks/auth'
import { Navigate, useLocation } from 'react-router-dom'
import TelefonoLayout from './TelefonoLayout'

function ProtectLayout() {

  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div role="status" aria-live="polite" className="flex min-h-screen items-center justify-center bg-noche-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-aji-500 border-t-transparent" />
        <span className="sr-only">Cargando sesión</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  return <TelefonoLayout />
}

export default ProtectLayout
