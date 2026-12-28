import { Link, useNavigate, useParams } from "react-router-dom"
import axios from "axios"
import { useAuth } from "@/hooks/auth"
import { useJoinPreview, useJoinTeam } from "@/hooks/team"
import { CustomToast } from "@/lib/handleToast"
import { usePageTitle } from "@/lib/pageTitle"
import Aparece from "@/components/motion/Aparece"
import EscudoEquipo from "@/components/torneo/EscudoEquipo"

function JoinTeamPage() {
  const { code = "" } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isLoading: abriendoSesion } = useAuth()
  const { data: equipo, isLoading, error } = useJoinPreview(isAuthenticated ? code : undefined)
  const { mutate: unirse, isPending } = useJoinTeam()
  usePageTitle(equipo ? `Unirse a ${equipo.name}` : "Unirse a un equipo")

  const respuesta = axios.isAxiosError(error) && error.response?.status === 404 ? error.response.data?.message : undefined
  const mensaje = typeof respuesta === "string" ? respuesta : "No se pudo abrir el enlace"

  return (
    <main className="flex min-h-screen items-center justify-center bg-noche-950 px-4 py-28">
      <Aparece className="w-full max-w-xl">
        <div className="escalon escalon-lg bg-noche-900 p-8 sm:p-12">
          <h1 className="titular text-[clamp(2.75rem,8vw,4.5rem)]">Únete al equipo</h1>
          {abriendoSesion || (isAuthenticated && isLoading) ? (
            <p role="status" className="mt-4 text-lg text-noche-200">Cargando el equipo...</p>
          ) : !isAuthenticated ? (
            <>
              <p className="mt-4 text-lg text-noche-100">Entra con tu cuenta para unirte y ver sus torneos.</p>
              <Link to={`/login?next=${encodeURIComponent(`/equipo/unirse/${code}`)}`} className="btn btn-aji escalon mt-8">Iniciar sesión</Link>
            </>
          ) : error || !equipo ? (
            <>
              <p role="alert" className="mt-4 text-lg text-noche-100">{mensaje}.</p>
              <Link to="/admin" className="btn btn-borde escalon mt-8">Ir a mi panel</Link>
            </>
          ) : (
            <>
              <div className="mt-8 flex items-center gap-4">
                <EscudoEquipo nombre={equipo.name} imagen={equipo.image} className="h-20 w-20 shrink-0 text-3xl" />
                <div className="min-w-0">
                  <p className="break-words font-display text-3xl font-extrabold uppercase leading-none text-sal">{equipo.name}</p>
                  <p className="mt-2 text-noche-200">Capitán: {equipo.captain}</p>
                </div>
              </div>
              {equipo.joined ? (
                <>
                  <p className="mt-6 text-lg text-noche-100">Ya eres parte de este equipo.</p>
                  <Link to="/admin/equipos" className="btn btn-aji escalon mt-8">Ver mis equipos</Link>
                </>
              ) : (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    unirse(code, {
                      onSuccess: () => {
                        CustomToast.success(`Ya estás en ${equipo.name}`)
                        navigate("/admin/equipos")
                      },
                    })
                  }
                  className="btn btn-aji escalon mt-8"
                >
                  {isPending ? "Entrando" : "Unirme al equipo"}
                </button>
              )}
            </>
          )}
        </div>
      </Aparece>
    </main>
  )
}

export default JoinTeamPage
