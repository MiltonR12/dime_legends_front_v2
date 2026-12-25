import { Link, useParams } from "react-router-dom"
import { usePublicTeam } from "@/hooks/team"
import { usePageTitle } from "@/lib/pageTitle"
import LoadingTournament from "@/components/loader/LoadingTournament"
import Aparece from "@/components/motion/Aparece"
import Titular from "@/components/motion/Titular"
import EscudoEquipo from "@/components/torneo/EscudoEquipo"
import FilaTorneo from "@/components/torneo/FilaTorneo"

function TeamPublicPage() {
  const { id } = useParams()
  const { data: equipo, isLoading } = usePublicTeam(id)
  usePageTitle(equipo?.name)

  if (isLoading) return <LoadingTournament />
  if (!equipo) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-noche-950 px-4 text-center">
        <h1 className="titular text-6xl">No encontramos ese equipo</h1>
        <Link to="/torneos" className="btn btn-aji escalon mt-8">Ver torneos</Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-noche-950 pb-24">
      <header className="bg-noche-900 pt-32">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 pb-14 sm:flex-row sm:items-end sm:gap-10 sm:px-6">
          <EscudoEquipo nombre={equipo.name} imagen={equipo.image} className="h-36 w-36 shrink-0 bg-noche-800 text-7xl sm:h-48 sm:w-48" />
          <div className="min-w-0">
            <Titular as="h1" lineas={[equipo.name]} className="text-[clamp(3.5rem,10vw,8rem)]" />
            <p className="mt-2 text-xl text-noche-100">Capitán: {equipo.captain}</p>
          </div>
        </div>
      </header>

      <div className="relative mx-auto grid max-w-[1320px] gap-12 px-4 pt-14 sm:px-6 lg:grid-cols-[1fr_1.7fr]">
        <section>
          <h2 className="titular text-4xl">Jugadores</h2>
          <ol className="mt-5 space-y-1">
            {equipo.players.map((jugador, i) => (
              <li key={`${jugador}-${i}`}>
                <Aparece desde="izquierda" retraso={Math.min(i, 8) * 0.05} className="flex items-center gap-4 bg-noche-900 px-4 py-3 text-lg">
                  <span aria-hidden className="w-6 font-marcador text-3xl leading-none text-maiz-500">{i + 1}</span>
                  <span className="min-w-0 break-words font-semibold">{jugador}</span>
                </Aparece>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="titular text-4xl">Sus torneos</h2>
          {equipo.tournaments.length ? (
            <ul className="mt-5 space-y-3">
              {equipo.tournaments.map((torneo) => <li key={torneo._id}><FilaTorneo torneo={torneo} /></li>)}
            </ul>
          ) : (
            <p className="mt-5 text-lg text-noche-200">Todavía no tiene torneos confirmados.</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default TeamPublicPage
