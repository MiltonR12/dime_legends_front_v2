import { RootState } from '@/app/store'
import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'
import LoadingTournament from '@/components/loader/LoadingTournament'

function ProtectLayout() {

  const { isAuthenticated, verificando } = useSelector((state: RootState) => state.auth)

  if (!isAuthenticated) {
    // Al recargar, la sesion tarda un momento en validarse: no hay que expulsar antes
    return verificando ? <LoadingTournament texto="Cargando…" /> : <Navigate to='/' />
  }

  return <Outlet />
}

export default ProtectLayout