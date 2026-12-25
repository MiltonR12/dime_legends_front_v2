import { useEffect, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { AnimatePresence, motion } from "framer-motion"
import { X } from "lucide-react"
import { nombreOrganizador } from "@/lib/organizadores"
import { getListTournamentThunk } from "@/app/redux/tournament/tournamentSlice"
import { type RootState, useAppDispatch } from "@/app/store"
import { estaVigente, inscripcionAbierta, ordenarTorneos } from "@/lib/torneo"
import CardTorneo from "@/components/card/CardTorneo"
import CardTorneoSkeleton from "@/components/skeleton/CardTorneoSkeleton"
import { Buscador, Selector } from "@/components/torneo/Filtros"
import HeroTorneos from "@/components/torneo/HeroTorneos"

const TODOS = "todos"

const ESTADOS = [
  { valor: TODOS, texto: "Todos" },
  { valor: "abiertos", texto: "Abiertos" },
  { valor: "jugados", texto: "Finalizados" },
]

const COSTOS = [
  { valor: TODOS, texto: "Cualquier costo" },
  { valor: "gratis", texto: "Gratis" },
  { valor: "pago", texto: "De pago" },
]

const sinTildes = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

function TorneoListPage() {
  const { listTournaments, isLoading } = useSelector((state: RootState) => state.tournament)
  const dispatch = useAppDispatch()

  // Los filtros viven en la URL: se pueden compartir y sobreviven a recargar
  const [parametros, setParametros] = useSearchParams()
  const busqueda = parametros.get("q") ?? ""
  const juego = parametros.get("juego") ?? TODOS
  const estado = parametros.get("estado") ?? TODOS
  const costo = parametros.get("costo") ?? TODOS
  const organizador = parametros.get("organizador") ?? ""

  useEffect(() => {
    dispatch(getListTournamentThunk())
  }, [dispatch])

  const filtrar = (clave: string, valor: string) =>
    setParametros(
      (previos) => {
        const nuevos = new URLSearchParams(previos)
        if (!valor || valor === TODOS) nuevos.delete(clave)
        else nuevos.set(clave, valor)
        return nuevos
      },
      { replace: true },
    )

  const torneos = useMemo(() => ordenarTorneos(listTournaments), [listTournaments])
  const juegos = useMemo(
    () => [
      { valor: TODOS, texto: "Todos los juegos" },
      ...[...new Set(torneos.map((t) => t.game))].sort().map((g) => ({ valor: g, texto: g })),
    ],
    [torneos],
  )

  const visibles = torneos.filter((torneo) => {
    const abierto = estaVigente(torneo) && inscripcionAbierta(torneo)
    return (
      sinTildes(torneo.name).includes(sinTildes(busqueda.trim())) &&
      (!organizador || nombreOrganizador(torneo.createdBy) === organizador) &&
      (juego === TODOS || torneo.game === juego) &&
      (estado === TODOS || (estado === "abiertos" ? abierto : !estaVigente(torneo))) &&
      (costo === TODOS || (costo === "gratis") === !torneo.payment?.amount)
    )
  })

  const cargando = isLoading && !torneos.length
  const conFiltros = Boolean(busqueda || organizador) || [juego, estado, costo].some((f) => f !== TODOS)

  return (
    <main className="min-h-screen overflow-x-clip bg-noche-950">
      <HeroTorneos torneos={torneos} />

      <section id="lista" aria-label="Filtros" className="relative z-10 scroll-mt-4 bg-noche-900">
        <div className="mx-auto max-w-[1320px] space-y-3 px-4 py-6 sm:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <Buscador valor={busqueda} onCambio={(v) => filtrar("q", v)} />
            <Selector titulo="Estado" opciones={ESTADOS} valor={estado} onCambio={(v) => filtrar("estado", v)} />
            <Selector titulo="Costo" opciones={COSTOS} valor={costo} onCambio={(v) => filtrar("costo", v)} />
          </div>
          {juegos.length > 2 && (
            <Selector titulo="Juego" opciones={juegos} valor={juego} onCambio={(v) => filtrar("juego", v)} className="border-t-2 border-noche-800 pt-3" />
          )}
        </div>
      </section>

      <section aria-label="Torneos" className="mx-auto max-w-[1320px] px-4 pb-24 pt-8 sm:px-6">
        {!cargando && (
          <div className="mb-9 flex flex-wrap items-center gap-x-5 gap-y-3">
            <p aria-live="polite" className="text-lg text-noche-200">
              {visibles.length} {visibles.length === 1 ? "torneo" : "torneos"}
              {conFiltros && ` de ${torneos.length}`}
            </p>
            {organizador && (
              <button type="button" onClick={() => filtrar("organizador", "")} className="foco escalon escalon-sm inline-flex min-h-11 items-center gap-2 bg-maiz-500 px-4 font-semibold text-noche-950">
                Organiza {organizador}
                <X className="h-5 w-5" aria-label="Quitar este filtro" />
              </button>
            )}
          </div>
        )}

        <ul className="relative grid gap-x-6 gap-y-11 md:grid-cols-2 lg:grid-cols-3">
          {cargando ? (
            Array.from({ length: 6 }, (_, i) => <li key={i}><CardTorneoSkeleton /></li>)
          ) : (
            <AnimatePresence mode="popLayout">
              {visibles.map((torneo, i) => (
                <motion.li
                  key={torneo._id}
                  layout
                  initial={{ opacity: 0, y: 48 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: Math.min(i, 5) * 0.06, ease: [0.16, 1, 0.3, 1] } }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                  transition={{ layout: { type: "spring", stiffness: 320, damping: 34 } }}
                >
                  <CardTorneo torneo={torneo} />
                </motion.li>
              ))}
            </AnimatePresence>
          )}
        </ul>

        {!cargando && visibles.length === 0 && (
          <motion.div
            className="escalon escalon-lg bg-noche-900 px-6 py-16 text-center"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="titular text-5xl">{torneos.length ? "Ninguno coincide" : "Aún no hay torneos"}</h2>
            <p className="mx-auto mt-3 max-w-md text-lg text-noche-200">
              {torneos.length
                ? "Prueba con otro juego o quita algún filtro."
                : "Únete al grupo de WhatsApp y te avisamos cuando salga la primera fecha."}
            </p>
            {torneos.length > 0 && (
              <button type="button" onClick={() => setParametros({}, { replace: true })} className="btn btn-aji escalon mt-6">
                Quitar filtros
              </button>
            )}
          </motion.div>
        )}
      </section>
    </main>
  )
}

export default TorneoListPage
