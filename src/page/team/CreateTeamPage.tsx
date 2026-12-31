import { useState, type ReactNode } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { Formik } from "formik"
import { FaWhatsapp } from "react-icons/fa"
import * as Yup from "yup"
import { ArrowLeft, Loader2 } from "lucide-react"
import type { OwnedTeam, Team } from "@/app/api/team/team.types"
import type { TournamentOne } from "@/app/api/tournament/tournament.types"
import { useAuth } from "@/hooks/auth"
import { useInscribeTeam, useMyTeams, useTeamsByTournament } from "@/hooks/team"
import { useTournament } from "@/hooks/tournament"
import { cuposMaximos, escenaTorneo, inscripcionAbierta, partesFecha, textoInscripcion } from "@/lib/torneo"
import { isPlayerId, playerIdRows, playerIdsSchema, usesPlayerIds } from "@/lib/mlbbId"
import { cn } from "@/lib/utils"
import { bannerUrls } from "@/components/input/BannerGallery"
import PlayerIdsInput from "@/components/form/PlayerIdsInput"
import UploadField from "@/components/form/UploadField"
import LoadingTournament from "@/components/loader/LoadingTournament"
import EscudoEquipo from "@/components/torneo/EscudoEquipo"
import VideoInscripcion from "@/components/torneo/VideoInscripcion"

const SIN_MIOS: OwnedTeam[] = []
const SIN_EQUIPOS: Team[] = []
const CON_ID = Yup.object({ playerIds: playerIdsSchema })

function CreateTeamPage() {
  const { id } = useParams()
  const { isAuthenticated, isLoading: abriendoSesion } = useAuth()
  const { data: torneo, isLoading } = useTournament(id)
  const { data: equipos = SIN_MIOS, isLoading: cargandoMios } = useMyTeams(isAuthenticated)
  // Solo inscribe quien lleva el equipo.
  const mios = equipos.filter((equipo) => equipo.relation === "owner")
  const { data: inscritos = SIN_EQUIPOS } = useTeamsByTournament(id)
  const { mutateAsync: inscribir } = useInscribeTeam()
  const [listo, setListo] = useState<{ grupo?: string | null } | null>(null)

  if (abriendoSesion || isLoading) return <LoadingTournament />
  if (!isAuthenticated) return <Navigate to={`/login?next=${encodeURIComponent(`/torneo/team/create/${id}`)}`} replace />
  if (!torneo || !id) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-noche-950 px-4 text-center">
        <h1 className="titular text-6xl">No encontramos ese torneo</h1>
        <Link to="/torneos" className="btn btn-aji escalon mt-8">Ver todos los torneos</Link>
      </main>
    )
  }

  const ocupados = inscritos.filter((equipo) => equipo.status !== "inactive").length
  const enFase = (torneo.phase ?? "inscription") === "inscription"
  const yaInscritos = new Set(inscritos.map((equipo) => equipo._id))
  const disponibles = mios.filter((equipo) => !yaInscritos.has(equipo._id))
  // En Mobile Legends cada jugador entra con su ID; en los demás juegos, con su nombre.
  const conId = usesPlayerIds(torneo.game)
  const minimo = torneo.config?.minPlayers || 1
  const maximo = Math.max(minimo, torneo.config?.maxPlayers || 10)
  const idsDe = (equipo?: OwnedTeam) => (conId ? playerIdRows(equipo?.players, minimo, maximo) : [])
  const abierto = inscripcionAbierta(torneo, ocupados)
  const crearEquipo = `/admin/equipos?nuevo=1&juego=${conId ? `mlbb&minimo=${minimo}` : "otro"}&next=${encodeURIComponent(`/torneo/team/create/${id}`)}`

  return (
    <main className="min-h-screen bg-noche-950 pb-24">
      <div className="mx-auto grid max-w-[1320px] items-start gap-8 px-4 pt-6 sm:px-6 sm:pt-8 lg:grid-cols-[380px_1fr] lg:gap-12">
        {/* Esta página no lleva el menú del sitio: sin esto no hay cómo salir. */}
        <nav aria-label="Volver" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 lg:col-span-2">
          <Link to={`/torneo/${id}`} className="btn btn-borde escalon px-4 sm:px-6">
            <ArrowLeft className="h-5 w-5" /> Volver al torneo
          </Link>
          <Link to="/torneos" className="py-2 font-semibold text-noche-100 transition-colors duration-150 hover:text-maiz-500">
            Todos los torneos
          </Link>
        </nav>
        {!listo && abierto && <VideoInscripcion />}
        <Resumen torneo={torneo} ocupados={ocupados} />

        <section className="min-w-0">
          {listo ? (
            <Aviso
              titulo={torneo.payment ? "Inscripción enviada" : "¡Equipo inscrito!"}
              texto={
                torneo.payment
                  ? `Tu equipo queda pendiente hasta que el organizador revise el pago de ${torneo.name}.`
                  : `Tu equipo ya participa en ${torneo.name}.`
              }
              nota={listo.grupo ? "Entra al grupo y comparte el enlace con tu equipo: ahí se avisan los horarios. También queda en tu panel, en Torneos que juego." : undefined}
            >
              {listo.grupo && (
                <a href={listo.grupo} target="_blank" rel="noreferrer" className="btn btn-aji escalon">
                  <FaWhatsapp className="h-6 w-6" /> Entrar al grupo de WhatsApp
                </a>
              )}
              <Link to={`/torneo/${id}`} className={cn("btn escalon", listo.grupo ? "btn-borde" : "btn-aji")}>Ver el torneo</Link>
            </Aviso>
          ) : !abierto ? (
            <Aviso
              titulo={enFase ? "Torneo completo" : "Inscripciones cerradas"}
              texto={enFase ? "Este torneo ya llegó al máximo de equipos." : "Este torneo ya no acepta inscripciones."}
            >
              <Link to="/torneos" className="btn btn-aji escalon">Buscar otro torneo</Link>
            </Aviso>
          ) : cargandoMios ? (
            <p role="status" className="text-lg text-noche-200">Cargando tus equipos...</p>
          ) : mios.length === 0 ? (
            <Aviso titulo="Primero arma tu equipo" texto="Se guarda en tu cuenta y te sirve para todos los torneos. Al terminar vuelves aquí para inscribirlo.">
              <Link to={crearEquipo} className="btn btn-aji escalon">Crear equipo</Link>
            </Aviso>
          ) : (
            <Formik<{ teamId: string; voucher: File | null; playerIds: string[] }>
              enableReinitialize
              initialValues={{ teamId: disponibles[0]?._id ?? "", voucher: null, playerIds: idsDe(disponibles[0]) }}
              validationSchema={conId ? CON_ID : undefined}
              onSubmit={({ teamId, voucher, playerIds }, { setSubmitting }) => {
                inscribir({ teamId, tournamentId: id, voucher, playerIds: conId ? playerIds : undefined })
                  .then((equipo) => setListo({ grupo: equipo.groupUrl }))
                  .catch(() => undefined)
                  .finally(() => setSubmitting(false))
              }}
            >
              {({ handleSubmit, values, setFieldValue, isSubmitting }) => (
                <form onSubmit={handleSubmit} className="space-y-10">
                  <div>
                    <h1 className="titular text-[clamp(3.25rem,8vw,6rem)]">Inscribe tu equipo</h1>
                    <fieldset className="mt-6">
                      <legend className="text-lg text-noche-100">Elige con cuál de tus equipos entras</legend>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {mios.map((equipo) => {
                          const inscrito = yaInscritos.has(equipo._id)
                          const elegido = !inscrito && values.teamId === equipo._id
                          return (
                            <label
                              key={equipo._id}
                              className={cn(
                                "escalon flex items-center gap-4 p-4 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:-outline-offset-4 has-[:focus-visible]:outline-sal",
                                inscrito ? "bg-noche-900 opacity-60" : elegido ? "bg-maiz-500 text-noche-950" : "cursor-pointer bg-noche-800 hover:bg-noche-700",
                              )}
                            >
                              <input
                                type="radio"
                                name="teamId"
                                value={equipo._id}
                                checked={elegido}
                                disabled={inscrito}
                                onChange={() => {
                                  setFieldValue("teamId", equipo._id)
                                  // Un equipo con ID guardados los trae; si no tiene, se queda lo que ya escribió.
                                  if (conId && equipo.players.some(isPlayerId)) setFieldValue("playerIds", idsDe(equipo))
                                }}
                                className="sr-only"
                              />
                              <EscudoEquipo nombre={equipo.name} imagen={equipo.image} className="h-14 w-14 text-2xl" />
                              <span className="min-w-0">
                                <span className="block truncate font-display text-2xl font-extrabold uppercase leading-tight">{equipo.name}</span>
                                <span className="block truncate">{inscrito ? "Ya está inscrito" : equipo.captain}</span>
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </fieldset>
                    <p className="mt-4 text-noche-200">
                      {disponibles.length === 0 && "Todos tus equipos ya están en este torneo. "}
                      <Link to={crearEquipo} className="font-semibold text-maiz-500 underline underline-offset-4 hover:text-sal">Crear otro equipo</Link>
                    </p>
                  </div>

                  {conId && disponibles.length > 0 && (
                    <PlayerIdsInput name="playerIds" minPlayers={minimo} maxPlayers={maximo} disabled={isSubmitting} />
                  )}

                  {torneo.payment && (
                    <div>
                      <h2 className="titular text-4xl">Paga la inscripción</h2>
                      <p className="mt-2 text-lg text-noche-100">Paga {torneo.payment.amount} Bs con el QR y sube la captura del comprobante.</p>
                      <div className="mt-5 grid items-start gap-5 sm:grid-cols-[auto_1fr]">
                        {torneo.payment.qrImage && (
                          <img src={torneo.payment.qrImage} alt="Código QR para pagar" className="max-h-72 w-full bg-white object-contain p-3 sm:w-64" />
                        )}
                        <UploadField name="voucher" className="min-h-64 w-full rounded-none border-2 border-dashed border-noche-600 bg-noche-900" />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || !values.teamId || (!!torneo.payment && !values.voucher)}
                    className="btn btn-aji escalon w-full sm:w-auto sm:min-w-72"
                  >
                    {isSubmitting ? <><Loader2 className="h-5 w-5 animate-spin" /> Inscribiendo...</> : "Inscribir equipo"}
                  </button>
                </form>
              )}
            </Formik>
          )}
        </section>
      </div>
    </main>
  )
}

function Resumen({ torneo, ocupados }: { torneo: TournamentOne; ocupados: number }) {
  const { larga, hora } = partesFecha(torneo.dateStart)
  const maximo = cuposMaximos(torneo)
  const { minPlayers = 1, maxPlayers = 10 } = torneo.config ?? {}
  const datos = [
    ["Fecha", `${larga}, ${hora}`],
    ["Inscripción", textoInscripcion(torneo)],
    ["Equipos", maximo ? `${ocupados} de ${maximo}` : `${ocupados}, sin límite`],
    ["Jugadores", minPlayers === maxPlayers ? `${maxPlayers} por equipo` : `De ${minPlayers} a ${maxPlayers} por equipo`],
  ]

  return (
    <aside className="escalon escalon-lg bg-noche-900 lg:sticky lg:top-24">
      <img src={bannerUrls(torneo)[0] || escenaTorneo(torneo)} alt="" className="h-40 w-full object-cover object-[75%_25%]" />
      <div className="p-6">
        <p className="titular break-words text-4xl">{torneo.name}</p>
        <dl className="mt-5 grid gap-3">
          {datos.map(([nombre, valor]) => (
            <div key={nombre}>
              <dt className="text-sm text-noche-200">{nombre}</dt>
              <dd className="font-semibold first-letter:uppercase">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}

function Aviso({ titulo, texto, nota, children }: { titulo: string; texto: string; nota?: string; children: ReactNode }) {
  return (
    <div role="status" className="escalon escalon-lg bg-noche-900 p-8 sm:p-12">
      <h1 className="titular text-[clamp(3rem,7vw,5.5rem)]">{titulo}</h1>
      <p className="mt-4 max-w-xl text-lg text-noche-100">{texto}</p>
      {nota && <p className="mt-3 max-w-xl text-lg text-noche-100">{nota}</p>}
      <div className="mt-8 flex flex-wrap gap-3">{children}</div>
    </div>
  )
}

export default CreateTeamPage
