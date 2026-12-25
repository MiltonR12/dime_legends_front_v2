import { useEffect, useMemo, useRef, useState } from "react"
import { useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { ArrowLeft, Maximize2 } from "lucide-react"
import { getBattlesThunk } from "@/app/redux/battle/battleSlice"
import type { TBattle } from "@/app/redux/battle/battle"
import { getTeamByTournamentThunk } from "@/app/redux/team/teamSlice"
import type { Team } from "@/app/redux/team/team"
import type { ListTournament, TournamentOne } from "@/app/redux/tournament/tournament"
import { getListTournamentThunk, getTournamentIdThunk } from "@/app/redux/tournament/tournamentSlice"
import { type RootState, useAppDispatch } from "@/app/store"
import {
  COLOR_ESTADO,
  ETIQUETA_ESTADO,
  cuposMaximos,
  escenaTorneo,
  estadoTorneo,
  inscripcionAbierta,
  ordenarTorneos,
  partesFecha,
  textoInscripcion,
} from "@/lib/torneo"
import { enlaceOrganizador, nombreOrganizador } from "@/lib/organizadores"
import { cn } from "@/lib/utils"
import { listPosition } from "@/payments/position"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import CardBattle from "@/components/card/CardBattle"
import CardTeam from "@/components/card/CardTeam"
import CardTorneo from "@/components/card/CardTorneo"
import LoadingTournament from "@/components/loader/LoadingTournament"
import Aparece from "@/components/motion/Aparece"
import Brasas from "@/components/motion/Brasas"
import CuentaAtras from "@/components/motion/CuentaAtras"
import Titular from "@/components/motion/Titular"
import Cupos from "@/components/torneo/Cupos"
import EscudoEquipo from "@/components/torneo/EscudoEquipo"
import { Selector } from "@/components/torneo/Filtros"

function TorneoPage() {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const { tournament, listTournaments } = useSelector((state: RootState) => state.tournament)
  const { teams } = useSelector((state: RootState) => state.team)
  const { battles } = useSelector((state: RootState) => state.battle)
  const [buscado, setBuscado] = useState(false)

  useEffect(() => {
    dispatch(getListTournamentThunk())
  }, [dispatch])

  useEffect(() => {
    if (!id) return
    let vigente = true
    setBuscado(false)
    dispatch(getTeamByTournamentThunk(id))
    dispatch(getBattlesThunk(id))
    dispatch(getTournamentIdThunk(id)).finally(() => vigente && setBuscado(true))
    return () => {
      vigente = false
    }
  }, [id, dispatch])

  // El store guarda el ultimo torneo abierto: solo vale si es el de esta direccion
  if (tournament?._id !== id || !tournament) {
    return buscado ? <NoEncontrado /> : <LoadingTournament />
  }

  return <Detalle torneo={tournament} equipos={teams} partidas={battles} otros={listTournaments.filter((t) => t._id !== id)} />
}

type DetalleProps = { torneo: TournamentOne; equipos: Team[]; partidas: TBattle[]; otros: ListTournament[] }

function Detalle({ torneo, equipos, partidas, otros }: DetalleProps) {
  const [seccion, setSeccion] = useState("info")
  const estado = estadoTorneo(torneo, equipos.length)
  const abierta = estado !== "finalizado" && inscripcionAbierta(torneo, equipos.length)
  const fecha = partesFecha(torneo.dateStart)
  const faltaEmpezar = new Date(torneo.dateStart).getTime() > Date.now()

  const secciones = [
    { valor: "info", texto: "Información" },
    { valor: "equipos", texto: `Equipos (${equipos.length})` },
    { valor: "partidas", texto: `Partidas (${partidas.length})` },
  ]

  return (
    <main className="min-h-screen overflow-x-clip bg-noche-950 pb-24">
      <Portada torneo={torneo}>
        <span className={cn("self-start px-3 py-1.5 font-bold", COLOR_ESTADO[estado])}>{ETIQUETA_ESTADO[estado]}</span>
        <Titular as="h1" lineas={[torneo.name]} retraso={0.35} className="mt-4 max-w-[14ch] text-[clamp(3.5rem,9vw,8rem)]" />
        <p className="mt-3 text-xl text-noche-100">{torneo.game}</p>
      </Portada>

      <section aria-label="Datos del torneo" className="relative z-10 bg-noche-900">
        <div aria-hidden className="greca absolute inset-x-0 -top-6 text-noche-900" />
        <div className="mx-auto grid max-w-[1320px] gap-x-10 gap-y-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_0.7fr_1fr_auto] lg:items-center">
          <Dato nombre="Fecha">
            <span className="first-letter:uppercase">{fecha.larga}</span>
            <span className="block text-base font-medium text-noche-200">{fecha.hora}</span>
          </Dato>
          <Dato nombre="Inscripción">{textoInscripcion(torneo)}</Dato>
          <Cupos equipos={equipos.length} maximo={cuposMaximos(torneo)} />
          {abierta ? (
            <Link to={`/torneo/team/create/${torneo._id}`} className="btn btn-aji escalon max-lg:hidden">Inscribir mi equipo</Link>
          ) : (
            <span aria-disabled="true" className="btn escalon">{estado === "finalizado" ? "Torneo finalizado" : ETIQUETA_ESTADO[estado]}</span>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {faltaEmpezar && (
          <Aparece className="mt-10 flex flex-wrap items-center gap-5">
            <p className="titular text-3xl">Empieza en</p>
            <CuentaAtras hasta={torneo.dateStart} />
          </Aparece>
        )}

        <Selector titulo="Secciones del torneo" opciones={secciones} valor={seccion} onCambio={setSeccion} className="mt-10 border-b-2 border-noche-800 pb-3 text-lg" />

        <AnimatePresence mode="wait">
          <motion.div
            key={seccion}
            className="pt-8"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24, transition: { duration: 0.12 } }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {seccion === "info" && <Informacion torneo={torneo} />}
            {seccion === "equipos" && <Equipos equipos={equipos} enlace={abierta ? `/torneo/team/create/${torneo._id}` : null} />}
            {seccion === "partidas" && <Partidas partidas={partidas} />}
          </motion.div>
        </AnimatePresence>

        {otros.length > 0 && (
          <section className="mt-24">
            <Titular lineas={["Más torneos"]} className="text-[clamp(3rem,7vw,5.5rem)]" />
            <ul className="mt-12 grid gap-x-6 gap-y-11 md:grid-cols-2 lg:grid-cols-3">
              {ordenarTorneos(otros).slice(0, 3).map((otro, i) => (
                <li key={otro._id} className={i === 2 ? "md:max-lg:hidden" : undefined}>
                  <Aparece retraso={i * 0.08} className="h-full"><CardTorneo torneo={otro} /></Aparece>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {abierta && (
        <motion.div
          className="fixed inset-x-0 bottom-0 z-40 bg-noche-950 p-3 lg:hidden"
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          transition={{ delay: 0.8, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <Link to={`/torneo/team/create/${torneo._id}`} className="btn btn-aji escalon w-full">
            Inscribir mi equipo, {textoInscripcion(torneo).toLowerCase()}
          </Link>
        </motion.div>
      )}
    </main>
  )
}

function Portada({ torneo, children }: { torneo: TournamentOne; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const quieto = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const fondoY = useTransform(scrollYProgress, [0, 1], quieto ? ["0%", "0%"] : ["0%", "26%"])
  const portada = torneo.image || escenaTorneo(torneo)

  return (
    <header ref={ref} className="relative min-h-[68vh] overflow-hidden">
      <motion.img
        src={portada}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[75%_25%]"
        initial={{ scale: 1.25 }}
        animate={{ scale: 1.04 }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: fondoY }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-noche-950 via-noche-950/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-noche-950/80 to-transparent" />
      <Brasas cantidad={36} className="absolute inset-0 h-full w-full" />
      <div className="relative mx-auto flex min-h-[68vh] max-w-[1320px] flex-col justify-end px-4 pb-16 pt-28 sm:px-6">
        {children}
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/torneos" className="inline-flex items-center gap-2 py-2 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500">
            <ArrowLeft className="h-5 w-5" /> Todos los torneos
          </Link>
          {torneo.image && (
            <Dialog>
              <DialogTrigger className="inline-flex items-center gap-2 py-2 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500">
                <Maximize2 className="h-5 w-5" /> Ver afiche
              </DialogTrigger>
              <DialogContent className="w-auto max-w-5xl border-0 bg-noche-950 p-0">
                <DialogTitle className="sr-only">Afiche de {torneo.name}</DialogTitle>
                <DialogDescription className="sr-only">Imagen completa que subió el organizador</DialogDescription>
                <img src={torneo.image} alt={`Afiche de ${torneo.name}`} className="max-h-[85vh] w-auto" />
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </header>
  )
}

function Dato({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-noche-200">{nombre}</p>
      <p className="text-xl font-bold">{children}</p>
    </div>
  )
}

function Informacion({ torneo }: { torneo: TournamentOne }) {
  const premios = (torneo.award ?? []).filter(Boolean)
  const reglas = (torneo.rules ?? []).filter(Boolean)
  const organizador = torneo.createdBy

  return (
    <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0 space-y-12">
        <section>
          <h2 className="titular text-4xl">De qué va</h2>
          <div
            dangerouslySetInnerHTML={{ __html: torneo.description }}
            className="midium mt-4 max-w-[68ch] overflow-x-hidden text-lg text-noche-100"
          />
        </section>
        {reglas.length > 0 && (
          <section>
            <h2 className="titular text-4xl">Reglas</h2>
            <ul className="mt-5 space-y-3">
              {reglas.map((regla, i) => (
                <li key={i}>
                  <Aparece desde="izquierda" retraso={Math.min(i, 6) * 0.05} className="flex gap-4 text-lg text-noche-100">
                    <span aria-hidden className="chakana mt-1.5 h-4 w-4 shrink-0 bg-aji-500" />
                    <span className="min-w-0 break-words">{regla}</span>
                  </Aparece>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="min-w-0 space-y-12">
        {premios.length > 0 && (
          <section>
            <h2 className="titular text-4xl">Premios</h2>
            <ol className="mt-5">
              {premios.map((premio, i) => (
                // Cada puesto entra un poco mas adentro: la lista tambien forma una escalera
                <li key={i} style={{ marginLeft: `${Math.min(i, 5) * 5}%` }}>
                  <Aparece desde="derecha" retraso={i * 0.09}>
                    <div className={cn("mb-1 flex items-center gap-4 px-5 py-4", i === 0 ? "bg-maiz-500 text-noche-950" : "bg-noche-800")}>
                      <span aria-hidden className={cn("font-marcador text-5xl leading-none", i > 0 && "text-maiz-500")}>{i + 1}</span>
                      <span className="min-w-0">
                        <span className={cn("block text-sm", i > 0 && "text-noche-200")}>{listPosition[i] ?? `${i + 1}.º lugar`}</span>
                        <span className="block break-words text-lg font-bold leading-snug">{premio}</span>
                      </span>
                    </div>
                  </Aparece>
                </li>
              ))}
            </ol>
          </section>
        )}
        {organizador && (
          <section>
            <h2 className="titular text-4xl">Organiza</h2>
            <div className="mt-5 flex items-center gap-4">
              <EscudoEquipo nombre={nombreOrganizador(organizador)} imagen={organizador.avatar} className="h-14 w-14 bg-noche-800 text-2xl" />
              <p className="text-lg font-bold">
                {nombreOrganizador(organizador)}
                <Link to={enlaceOrganizador(nombreOrganizador(organizador))} className="block text-base font-semibold text-maiz-500 underline underline-offset-4 hover:text-sal">
                  Ver sus torneos
                </Link>
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function Equipos({ equipos, enlace }: { equipos: Team[]; enlace: string | null }) {
  if (!equipos.length) {
    return (
      <Vacio titulo="Sin equipos todavía" texto={enlace ? "El primer cupo está libre." : "Nadie llegó a inscribirse en este torneo."}>
        {enlace && <Link to={enlace} className="btn btn-aji escalon mt-6">Ser el primero</Link>}
      </Vacio>
    )
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {equipos.map((equipo, i) => (
        <motion.li
          key={equipo._id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: Math.min(i, 11) * 0.04 }}
        >
          <CardTeam team={equipo} />
        </motion.li>
      ))}
    </ul>
  )
}

function Partidas({ partidas }: { partidas: TBattle[] }) {
  const rondas = useMemo(() => {
    const porRonda = new Map<number, TBattle[]>()
    for (const partida of partidas) porRonda.set(partida.round, [...(porRonda.get(partida.round) ?? []), partida])
    return [...porRonda].sort(([a], [b]) => a - b)
  }, [partidas])

  if (!rondas.length) return <Vacio titulo="Sin partidas todavía" texto="Los cruces se publican aquí cuando el organizador arma las llaves." />

  return (
    <div className="space-y-12">
      {rondas.map(([ronda, cruces]) => (
        <section key={ronda}>
          <h2 className="titular text-4xl">Ronda {ronda}</h2>
          <ul className="mt-5 space-y-4">
            {cruces.map((partida, i) => (
              <li key={partida._id}>
                <Aparece retraso={Math.min(i, 5) * 0.05}>
                  <CardBattle date={partida.date} teamA={partida.teamOne} teamB={partida.teamTwo} winner={partida.winner} group={partida.group} />
                </Aparece>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Vacio({ titulo, texto, children }: { titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <div className="escalon escalon-lg bg-noche-900 px-6 py-14 text-center">
      <h2 className="titular text-4xl">{titulo}</h2>
      <p className="mt-3 text-lg text-noche-200">{texto}</p>
      {children}
    </div>
  )
}

function NoEncontrado() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-noche-950 px-4 text-center">
      <h1 className="titular text-6xl">No encontramos ese torneo</h1>
      <p className="mt-4 text-lg text-noche-200">Puede que el organizador lo haya retirado o que el enlace esté incompleto.</p>
      <Link to="/torneos" className="btn btn-aji escalon mt-8">Ver todos los torneos</Link>
    </main>
  )
}

export default TorneoPage
