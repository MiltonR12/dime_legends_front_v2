import { Link, useNavigate, useParams } from "react-router-dom"
import axios from "axios"
import { useAuth } from "@/hooks/auth"
import { useAcceptInvite, useInvitePreview, useRejectInvite } from "@/hooks/staff"
import { usePageTitle } from "@/lib/pageTitle"
import Aparece from "@/components/motion/Aparece"

function InvitePage() {
  const { token = "" } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isLoading: abriendoSesion } = useAuth()
  const { data, isLoading, error } = useInvitePreview(isAuthenticated ? token : undefined)
  const { mutate: aceptar, isPending: aceptando } = useAcceptInvite(token)
  const { mutate: rechazar, isPending: rechazando } = useRejectInvite(token)
  usePageTitle(data?.tournament.name)

  const ocupado = aceptando || rechazando
  const mensaje =
    axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
      ? error.response.data.message
      : "Esta invitación no está disponible"

  return (
    <main className="flex min-h-screen items-center justify-center bg-noche-950 px-4 py-28">
      <Aparece className="w-full max-w-xl">
        <div className="escalon escalon-lg bg-noche-900 p-8 sm:p-12">
          <h1 className="titular text-[clamp(3rem,8vw,5rem)]">Invitación a organizar</h1>
          {abriendoSesion || (isAuthenticated && isLoading) ? (
            <p role="status" className="mt-4 text-lg text-noche-200">Cargando la invitación...</p>
          ) : !isAuthenticated ? (
            <>
              <p className="mt-4 text-lg text-noche-100">Entra con la cuenta que recibió la invitación para aceptarla o rechazarla.</p>
              <Link to={`/login?next=${encodeURIComponent(`/invitacion/${token}`)}`} className="btn btn-aji escalon mt-8">Iniciar sesión</Link>
            </>
          ) : error || !data ? (
            <>
              <p role="alert" className="mt-4 text-lg text-noche-100">{mensaje}</p>
              <Link to="/torneos" className="btn btn-borde escalon mt-8">Ver torneos</Link>
            </>
          ) : (
            <>
              <p className="mt-4 text-lg text-noche-100">
                Te invitaron a organizar <strong className="text-sal">{data.tournament.name}</strong>
                {data.tournament.game ? `, de ${data.tournament.game}` : ""}.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() =>
                    aceptar(undefined, {
                      onSuccess: (resultado) =>
                        navigate(resultado?.tournamentId ? `/admin/torneo/${resultado.tournamentId}` : "/admin"),
                    })
                  }
                  className="btn btn-aji escalon"
                >
                  Aceptar
                </button>
                <button type="button" disabled={ocupado} onClick={() => rechazar(undefined, { onSuccess: () => navigate("/") })} className="btn btn-borde escalon">
                  Rechazar
                </button>
              </div>
            </>
          )}
        </div>
      </Aparece>
    </main>
  )
}

export default InvitePage
