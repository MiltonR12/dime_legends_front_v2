import { Link, useNavigate, useParams } from "react-router-dom"
import axios from "axios"
import type { InvitePreview } from "@/app/api/tournament/staff.types"
import { useAuth, useLogout } from "@/hooks/auth"
import { useAcceptInvite, useInvitePreview, useRejectInvite } from "@/hooks/staff"
import { tournamentHome } from "@/layout/admin/navigation"
import { expiresIn, formatDate } from "@/lib/date"
import { usePageTitle } from "@/lib/pageTitle"
import { ROLE_INFO } from "@/lib/tournamentRoles"
import Aparece from "@/components/motion/Aparece"

function Dato({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-noche-200">{nombre}</dt>
      <dd className="text-lg font-bold">{children}</dd>
    </div>
  )
}

function Invitacion({ token, data }: { token: string; data: InvitePreview }) {
  const navigate = useNavigate()
  const { mutate: aceptar, isPending: aceptando } = useAcceptInvite()
  const { mutate: rechazar, isPending: rechazando } = useRejectInvite()
  const ocupado = aceptando || rechazando
  const { tournament, invitedBy, role } = data
  const quien = invitedBy ? `${invitedBy.firstName} ${invitedBy.lastName}`.trim() : tournament.organizer
  const fecha = formatDate(tournament.dateStart, "large", "day")

  return (
    <>
      <p className="mt-4 text-lg text-noche-100">
        {quien ? (
          <>
            <strong className="text-sal">{quien}</strong> te invita a ayudar en{" "}
          </>
        ) : (
          "Te invitaron a ayudar en "
        )}
        <strong className="text-sal">{tournament.name}</strong>.
      </p>
      <dl className="mt-8 grid gap-5 sm:grid-cols-2">
        <Dato nombre="Tu rol">{ROLE_INFO[role].label}</Dato>
        {tournament.game && <Dato nombre="Juego">{tournament.game}</Dato>}
        {tournament.organizer && <Dato nombre="Organiza">{tournament.organizer}</Dato>}
        {fecha && (
          <Dato nombre="Empieza">
            <span className="inline-block first-letter:uppercase">{fecha}</span>
          </Dato>
        )}
      </dl>
      <p className="mt-6 text-noche-100">
        {ROLE_INFO[role].invited} {expiresIn(data.expiresAt)}.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={ocupado}
          onClick={() => aceptar(token, { onSuccess: () => navigate(tournamentHome({ ...tournament, myRole: role })) })}
          className="btn btn-aji escalon"
        >
          {aceptando ? "Aceptando" : "Aceptar"}
        </button>
        <button type="button" disabled={ocupado} onClick={() => rechazar(token, { onSuccess: () => navigate("/") })} className="btn btn-borde escalon">
          Rechazar
        </button>
      </div>
    </>
  )
}

function InvitePage() {
  const { token = "" } = useParams()
  const navigate = useNavigate()
  const logout = useLogout()
  const { user, isAuthenticated, isLoading: abriendoSesion } = useAuth()
  const { data, isLoading, error } = useInvitePreview(isAuthenticated ? token : undefined)
  usePageTitle(data?.tournament.name)

  const entrar = `/login?next=${encodeURIComponent(`/invitacion/${token}`)}`
  const respuesta = axios.isAxiosError(error) ? error.response : undefined
  const otraCuenta = respuesta?.status === 403
  const mensaje = typeof respuesta?.data?.message === "string" ? respuesta.data.message : "Esta invitación no está disponible"

  return (
    <main className="flex min-h-screen items-center justify-center bg-noche-950 px-4 py-28">
      <Aparece className="w-full max-w-xl">
        <div className="escalon escalon-lg bg-noche-900 p-8 sm:p-12">
          <h1 className="titular text-[clamp(2.75rem,8vw,4.5rem)]">Te invitaron a un torneo</h1>
          {abriendoSesion || (isAuthenticated && isLoading) ? (
            <p role="status" className="mt-4 text-lg text-noche-200">Cargando la invitación...</p>
          ) : !isAuthenticated ? (
            <>
              <p className="mt-4 text-lg text-noche-100">Entra con la cuenta que recibió la invitación para aceptarla o rechazarla.</p>
              <Link to={entrar} className="btn btn-aji escalon mt-8">Iniciar sesión</Link>
            </>
          ) : error || !data ? (
            <>
              <p role="alert" className="mt-4 text-lg text-noche-100">{mensaje}.</p>
              {otraCuenta ? (
                <>
                  <p className="mt-2 break-words text-noche-200">Ahora estás con {user?.email}.</p>
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      navigate(entrar)
                    }}
                    className="btn btn-aji escalon mt-8"
                  >
                    Entrar con otra cuenta
                  </button>
                </>
              ) : (
                <Link to="/admin" className="btn btn-borde escalon mt-8">Ir a mi panel</Link>
              )}
            </>
          ) : (
            <Invitacion token={token} data={data} />
          )}
        </div>
      </Aparece>
    </main>
  )
}

export default InvitePage
