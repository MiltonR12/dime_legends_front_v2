import { useMemo, useRef, useState } from "react"
import axios from "axios"
import { Link, useParams } from "react-router-dom"
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from "lucide-react"
import type { TBattle } from "@/app/api/battle/battle.types"
import type { Team } from "@/app/api/team/team.types"
import type { ListTournament, PublicOrganizer, TournamentOne } from "@/app/api/tournament/tournament.types"
import { useAuth } from "@/hooks/auth"
import { useBattles } from "@/hooks/battle"
import { useGameHistory } from "@/hooks/broadcast"
import { useTeamsByTournament } from "@/hooks/team"
import { useAgentBoard } from "@/hooks/agent"
import { usesPlayerIds } from "@/lib/mlbbId"
import { rolesQueFaltan } from "@/lib/agentes"
import { useTournament, useTournaments } from "@/hooks/tournament"
import { usePageTitle } from "@/lib/pageTitle"
import { richHtml } from "@/lib/sanitize"
import { bannerUrls } from "@/components/input/BannerGallery"
import BracketCanvas from "@/components/bracket/BracketCanvas"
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
import CompartirTorneo from "@/components/torneo/CompartirTorneo"
import Cupos from "@/components/torneo/Cupos"
import EscudoEquipo from "@/components/torneo/EscudoEquipo"
import { Selector } from "@/components/torneo/Filtros"
import EstadisticasTorneo from "@/components/torneo/EstadisticasTorneo"

const SIN_TORNEOS: ListTournament[] = []
const SIN_EQUIPOS: Team[] = []
const SIN_PARTIDAS: TBattle[] = []

function TorneoPage() {
  const { id } = useParams()
  const { data: torneo, isLoading, error, refetch, isRefetching } = useTournament(id, true)
  const { data: torneos = SIN_TORNEOS } = useTournaments()
  const { data: equipos = SIN_EQUIPOS } = useTeamsByTournament(id)
  const { data: partidas = SIN_PARTIDAS } = useBattles(id)
  usePageTitle(torneo?.name)

  if (isLoading) return <LoadingTournament />
  if (!torneo) {
    const falta = !error || (axios.isAxiosError(error) && error.response?.status === 404)
    return falta ? <NoEncontrado /> : <SinConexion onReintentar={() => refetch()} reintentando={isRefetching} />
  }

  return <Detalle key={torneo._id} torneo={torneo} equipos={equipos} partidas={partidas} otros={torneos.filter((t) => t._id !== id)} />
}

type DetalleProps = { torneo: TournamentOne; equipos: Team[]; partidas: TBattle[]; otros: ListTournament[] }

function Detalle({ torneo, equipos, partidas, otros }: DetalleProps) {
  const [seccion, setSeccion] = useState("info")
  const { isAuthenticated } = useAuth()
  const inscribir = `/torneo/team/create/${torneo._id}`
  const enlaceInscribir = isAuthenticated ? inscribir : `/login?next=${encodeURIComponent(inscribir)}`
  const { data: historial } = useGameHistory(torneo._id, torneo.game === "Mobile Legends")
  const estado = estadoTorneo(torneo, equipos.length)
  const abierta = inscripcionAbierta(torneo, equipos.length)
  const fecha = partesFecha(torneo.dateStart)
  const faltaEmpezar = torneo.phase !== "running" && torneo.phase !== "finished" && new Date(torneo.dateStart).getTime() > Date.now()

  const secciones = [
    { valor: "info", texto: "Información" },
    { valor: "equipos", texto: `Equipos (${equipos.length})` },
    { valor: "partidas", texto: `Partidas (${partidas.length})` },
    ...(partidas.length ? [{ valor: "llaves", texto: "Llaves" }] : []),
    ...(historial?.games.length ? [{ valor: "estadisticas", texto: "Estadísticas" }] : []),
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
            <Link to={enlaceInscribir} className="btn btn-aji escalon max-lg:hidden">Inscribir mi equipo</Link>
          ) : (
            <span aria-disabled="true" className="btn escalon">{estado === "finalizado" ? "Torneo finalizado" : ETIQUETA_ESTADO[estado]}</span>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {abierta && usesPlayerIds(torneo.game) && <SinEquipo torneo={torneo._id} conSesion={isAuthenticated} />}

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
            {seccion === "equipos" && <Equipos equipos={equipos} enlace={abierta ? enlaceInscribir : null} />}
            {seccion === "partidas" && <Partidas partidas={partidas} />}
            {seccion === "estadisticas" && historial && <EstadisticasTorneo historial={historial} />}
            {seccion === "llaves" && (
              <div className="admin-theme escalon h-[70vh] min-h-[420px] overflow-hidden">
                <BracketCanvas tournamentId={torneo._id} readOnly />
              </div>
            )}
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
          <Link to={enlaceInscribir} className="btn btn-aji escalon w-full">
            Inscribir mi equipo, {textoInscripcion(torneo).toLowerCase()}
          </Link>
        </motion.div>
      )}
    </main>
  )
}

/** Entrada a buscar equipo, con cuántos buscan para que se anime a entrar. Solo Mobile Legends. */
function SinEquipo({ torneo, conSesion }: { torneo: string; conSesion: boolean }) {
  const { data } = useAgentBoard(torneo)
  const ruta = (lado?: "equipo") => {
    const destino = `/torneo/${torneo}/sin-equipo${lado ? "?lado=equipo" : ""}`
    return conSesion ? destino : `/login?next=${encodeURIComponent(destino)}`
  }
  const post = data?.posts[0]
  return (
    <Aparece className="escalon mt-10 flex flex-col gap-5 bg-noche-900 p-6 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="titular text-3xl">¿No tienes equipo completo?</p>
        <p className="mt-2 text-lg text-noche-100">
          {data && data.total > 0
            ? `${data.total === 1 ? "1 jugador busca" : `${data.total} jugadores buscan`} equipo${data.posts.length ? ` y ${data.posts.length === 1 ? "1 equipo busca" : `${data.posts.length} equipos buscan`} jugadores` : ""}.`
            : data?.posts.length
              ? `${data.posts.length === 1 ? "1 equipo busca" : `${data.posts.length} equipos buscan`} jugadores.`
              : "Juega solo o completa tu equipo en un minuto."}
          {post && ` A ${post.team.name} le falta ${rolesQueFaltan(post.roles)}.`}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to={ruta()} className="btn btn-aji escalon">Busco equipo</Link>
        <Link to={ruta("equipo")} className="btn btn-borde escalon">Me faltan jugadores</Link>
      </div>
    </Aparece>
  )
}

function Portada({ torneo, children }: { torneo: TournamentOne; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const quieto = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const fondoY = useTransform(scrollYProgress, [0, 1], quieto ? ["0%", "0%"] : ["0%", "26%"])
  const banners = bannerUrls(torneo)
  const [elegido, setElegido] = useState(0)
  const portada = banners[elegido] || escenaTorneo(torneo)

  return (
    <header ref={ref} className="relative min-h-[68vh] overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: fondoY }}>
        <AnimatePresence>
          <motion.img
            key={portada}
            src={portada}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[75%_25%]"
            initial={{ scale: 1.25, opacity: 0 }}
            animate={{ scale: 1.04, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], opacity: { duration: 0.4 } }}
          />
        </AnimatePresence>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-noche-950 via-noche-950/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-noche-950/80 to-transparent" />
      <Brasas cantidad={36} className="absolute inset-0 h-full w-full" />
      <div className="relative mx-auto flex min-h-[68vh] max-w-[1320px] flex-col justify-end px-4 pb-16 pt-28 sm:px-6">
        {children}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link to="/torneos" className="inline-flex items-center gap-2 py-2 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500">
            <ArrowLeft className="h-5 w-5" /> Todos los torneos
          </Link>
          {banners.length > 0 && (
            <Dialog>
              <DialogTrigger className="inline-flex items-center gap-2 py-2 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500">
                <Maximize2 className="h-5 w-5" /> Ver afiche
              </DialogTrigger>
              <DialogContent className="w-auto max-w-5xl border-0 bg-noche-950 p-0">
                <DialogTitle className="sr-only">Afiche de {torneo.name}</DialogTitle>
                <DialogDescription className="sr-only">Imagen completa que subió el organizador</DialogDescription>
                <img src={portada} alt={`Afiche de ${torneo.name}`} className="max-h-[85vh] w-auto" />
              </DialogContent>
            </Dialog>
          )}
          <CompartirTorneo id={torneo._id} nombre={torneo.name} />
          {banners.length > 1 && (
            <div role="group" aria-label="Imágenes del torneo" className="flex gap-2">
              {banners.map((banner, i) => (
                <button
                  key={banner}
                  type="button"
                  aria-label={`Ver imagen ${i + 1}`}
                  aria-pressed={i === elegido}
                  onClick={() => setElegido(i)}
                  className={cn("foco escalon escalon-sm h-11 w-16 p-0.5 transition-colors duration-150", i === elegido ? "bg-maiz-500" : "bg-noche-700 hover:bg-noche-400")}
                >
                  <img src={banner} alt="" className="escalon escalon-sm h-full w-full object-cover" />
                </button>
              ))}
            </div>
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

/** Quien publica y sus coorganizadores, sin repetir. */
const organizadores = ({ organizer, coorganizers = [] }: TournamentOne) => {
  const porPagina = new Map<string, PublicOrganizer>()
  for (const persona of [organizer, ...coorganizers]) if (persona?.pageId) porPagina.set(persona.pageId, persona)
  return [...porPagina.values()]
}

function Informacion({ torneo }: { torneo: TournamentOne }) {
  const premios = (torneo.award ?? []).filter(Boolean)
  const reglas = (torneo.rules ?? []).filter(Boolean)
  const anfitriones = organizadores(torneo)

  return (
    <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0 space-y-12">
        <section>
          <h2 className="titular text-4xl">De qué va</h2>
          <div
            dangerouslySetInnerHTML={{ __html: richHtml(torneo.description) }}
            className="texto-rico mt-5 max-w-[68ch] text-lg text-noche-100"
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
        {anfitriones.length > 0 && (
          <section>
            <h2 className="titular text-4xl">{anfitriones.length > 1 ? "Organizan" : "Organiza"}</h2>
            <ul className="mt-5 space-y-2">
              {anfitriones.map((anfitrion) => (
                <li key={anfitrion.pageId}>
                  <Link to={`/organizador/${anfitrion.pageId}`} className="foco escalon group flex items-center gap-4 bg-noche-900 p-3 transition-colors duration-150 hover:bg-noche-800">
                    <EscudoEquipo nombre={anfitrion.name} imagen={anfitrion.image} className="h-14 w-14 bg-noche-800 text-2xl" />
                    <span className="min-w-0 flex-1 break-words text-lg font-bold">{anfitrion.name}</span>
                    <ArrowRight aria-hidden className="mr-2 h-5 w-5 shrink-0 text-maiz-500 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {!!torneo.sponsors?.length && (
          <section>
            <h2 className="titular text-4xl">Patrocinadores</h2>
            <ul className="mt-5 space-y-2">
              {torneo.sponsors.map((sponsor) => {
                const content = (
                  <>
                    <img src={sponsor.logoUrl} alt="" loading="lazy" className="h-16 w-24 shrink-0 object-contain" />
                    <span className="min-w-0 flex-1 break-words text-lg font-bold">{sponsor.name}</span>
                  </>
                )
                const row = "escalon flex items-center gap-4 bg-noche-900 p-3"
                return (
                  <li key={sponsor.id}>
                    {sponsor.url && /^https?:\/\//i.test(sponsor.url) ? (
                      <a href={sponsor.url} target="_blank" rel="noopener noreferrer sponsored" className={cn(row, "foco transition-colors hover:bg-noche-800")}>
                        {content}
                        <ArrowUpRight aria-hidden className="mr-2 h-5 w-5 shrink-0 text-maiz-500" />
                      </a>
                    ) : (
                      <div className={row}>{content}</div>
                    )}
                  </li>
                )
              })}
            </ul>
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

function SinConexion({ onReintentar, reintentando }: { onReintentar: () => void; reintentando: boolean }) {
  return (
    <main role="alert" className="flex min-h-screen flex-col items-center justify-center bg-noche-950 px-4 text-center">
      <h1 className="titular text-6xl">No pudimos abrir el torneo</h1>
      <p className="mt-4 text-lg text-noche-200">Revisa tu conexión e inténtalo de nuevo.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onReintentar} disabled={reintentando} className="btn btn-aji escalon">
          {reintentando ? "Reintentando..." : "Reintentar"}
        </button>
        <Link to="/torneos" className="btn btn-borde escalon">Ver torneos</Link>
      </div>
    </main>
  )
}

export default TorneoPage
