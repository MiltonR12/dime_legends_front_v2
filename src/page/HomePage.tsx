import { useEffect, useMemo } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import { ArrowRight } from "lucide-react"
import { type RootState, useAppDispatch } from "@/app/store"
import { getListTournamentThunk } from "@/app/redux/tournament/tournamentSlice"
import { estaVigente, ordenarTorneos } from "@/lib/torneo"
import CardTorneo from "@/components/card/CardTorneo"
import CardTorneoSkeleton from "@/components/skeleton/CardTorneoSkeleton"
import Aparece from "@/components/motion/Aparece"
import Contador from "@/components/motion/Contador"
import Titular from "@/components/motion/Titular"
import Hero from "@/components/home/Hero"
import CintaJuegos from "@/components/home/CintaJuegos"
import Escalera from "@/components/home/Escalera"
import QuienesOrganizan from "@/components/home/QuienesOrganizan"
import Organizadores from "@/components/home/Organizadores"
import Cierre from "@/components/home/Cierre"

function HomePage() {
  const { listTournaments, isLoading } = useSelector((state: RootState) => state.tournament)
  const { isAuthenticated } = useSelector((state: RootState) => state.auth)
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(getListTournamentThunk())
  }, [dispatch])

  const torneos = useMemo(() => ordenarTorneos(listTournaments), [listTournaments])
  const juegos = useMemo(() => [...new Set(torneos.map((t) => t.game))], [torneos])
  const equipos = torneos.reduce((total, t) => total + (t.teamsCount || 0), 0)
  const hayVigentes = torneos.some(estaVigente)
  const cargando = isLoading && !torneos.length

  const cifras = [
    { valor: torneos.length, nombre: "torneos" },
    { valor: equipos, nombre: "equipos inscritos" },
    { valor: juegos.length, nombre: "juegos" },
  ].filter(({ valor }) => valor > 0)

  return (
    <main className="overflow-x-clip bg-noche-950">
      <Hero torneo={torneos[0]} cargando={cargando} autenticado={isAuthenticated} />
      <CintaJuegos juegos={juegos} />

      {(cargando || torneos.length > 0) && (
        <section className="bg-noche-900 py-20 lg:py-28">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <Titular
                lineas={hayVigentes ? ["Entra", "a la llave"] : ["Lo último", "que se jugó"]}
                className="text-[clamp(4rem,9vw,7.5rem)]"
              />
              <dl className="flex flex-wrap gap-x-10 gap-y-4">
                {cifras.map(({ valor, nombre }) => (
                  <div key={nombre} className="flex flex-col-reverse">
                    <dt className="text-noche-200">{nombre}</dt>
                    <dd className="font-marcador text-7xl leading-[0.8] text-maiz-500"><Contador valor={valor} /></dd>
                  </div>
                ))}
              </dl>
            </div>

            <ul className="mt-14 grid gap-x-6 gap-y-11 md:grid-cols-2 lg:grid-cols-3">
              {cargando
                ? Array.from({ length: 3 }, (_, i) => <li key={i}><CardTorneoSkeleton /></li>)
                : torneos.slice(0, 3).map((torneo, i) => (
                    <li key={torneo._id} className={i === 2 ? "md:max-lg:hidden" : undefined}>
                      <Aparece retraso={i * 0.1} className="h-full"><CardTorneo torneo={torneo} /></Aparece>
                    </li>
                  ))}
            </ul>

            <Aparece className="mt-10">
              <Link to="/torneos" className="btn btn-borde escalon group">
                Ver todos los torneos <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Aparece>
          </div>
        </section>
      )}

      <Escalera />
      <QuienesOrganizan torneos={torneos} />
      <Organizadores autenticado={isAuthenticated} />
      <Cierre autenticado={isAuthenticated} />
    </main>
  )
}

export default HomePage
