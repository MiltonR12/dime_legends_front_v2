import { Link } from "react-router-dom"
import type { ListTournament } from "@/app/api/tournament/tournament.types"
import { estaVigente, inscripcionAbierta, partesFecha } from "@/lib/torneo"
import CuentaAtras from "../motion/CuentaAtras"

type Props = { torneo?: ListTournament; cargando: boolean }

/** Franja bajo el hero: cuenta atras del proximo torneo o, si no hay, el ultimo que se jugo. */
function FranjaProximo({ torneo, cargando }: Props) {
  const vigente = torneo ? estaVigente(torneo) : false
  const empezo = torneo ? new Date(torneo.dateStart).getTime() <= Date.now() : false

  return (
    <div className="relative z-10 bg-noche-950">
      <div aria-hidden className="greca absolute inset-x-0 -top-6 text-noche-950" />
      <div className="mx-auto flex min-h-[132px] max-w-[1320px] flex-col justify-center gap-5 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
        {torneo ? (
          <>
            <div className="min-w-0">
              <p className="text-noche-300">{vigente ? "Próximo torneo" : "Último torneo jugado"}</p>
              <p className="titular mt-1 text-4xl sm:text-5xl">{torneo.name}</p>
              <p className="mt-2 text-noche-200">{torneo.game}, {partesFecha(torneo.dateStart).larga}</p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {vigente && !empezo && <CuentaAtras hasta={torneo.dateStart} />}
              <Link to={`/torneo/${torneo._id}`} className={`btn escalon ${vigente ? "btn-aji" : "btn-borde"}`}>
                {inscripcionAbierta(torneo) && vigente ? "Inscribirme" : vigente ? "Ver torneo" : "Ver cómo quedó"}
              </Link>
            </div>
          </>
        ) : cargando ? (
          <div className="h-16 w-72 max-w-full animate-cargando bg-noche-800" />
        ) : (
          <>
            <p className="titular text-4xl">Pronto anunciamos fecha</p>
            <a href="https://chat.whatsapp.com/LgwUb7ngTC5DYfjO5bOSyM" target="_blank" rel="noreferrer" className="btn btn-aji escalon">
              Avísame por WhatsApp
            </a>
          </>
        )}
      </div>
    </div>
  )
}

export default FranjaProximo
