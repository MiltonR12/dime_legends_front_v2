import { useState, type ReactNode } from "react"
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom"
import { FaWhatsapp } from "react-icons/fa"
import { ArrowLeft, Check, Minus, Plus } from "lucide-react"
import type { AgentBoard, MyCard, PublicAgent, TeamPost, TeamRequest } from "@/app/api/agent/agent.types"
import type { TournamentOne } from "@/app/api/tournament/tournament.types"
import { useAuth } from "@/hooks/auth"
import {
  useAcceptRequest,
  useAgentBoard,
  useApply,
  useCaptainView,
  useDeclineRequest,
  useInvite,
  useSaveCard,
  useSaveTeamSearch,
  useWithdrawCard,
} from "@/hooks/agent"
import { useMyTeams, usePlayerName } from "@/hooks/team"
import { useTournament } from "@/hooks/tournament"
import { enlaceWhatsapp, PUESTOS, RANGOS, ROLES, rolesQueFaltan, sirvePara, textoRango, textoRol, type Puesto, type Rango, type Rol } from "@/lib/agentes"
import { isPlayerId, joinPlayerId, splitPlayerId, usesPlayerIds } from "@/lib/mlbbId"
import { usePageTitle } from "@/lib/pageTitle"
import { cn } from "@/lib/utils"
import LoadingTournament from "@/components/loader/LoadingTournament"
import EscudoEquipo from "@/components/torneo/EscudoEquipo"
import IconoRol from "@/components/torneo/IconoRol"
import SelectPublico from "@/components/form/SelectPublico"
import { Selector } from "@/components/torneo/Filtros"

const CAMPO =
  "h-12 w-full min-w-0 border-2 border-noche-700 bg-noche-900 px-3 text-lg text-sal outline-none transition-colors duration-150 placeholder:text-noche-400 focus:border-aji-500"

type Lado = "jugador" | "equipo"

/** Jugadores sin equipo y equipos a los que les falta gente. Solo en torneos de Mobile Legends. */
function SinEquipoPage() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const lado: Lado = params.get("lado") === "equipo" ? "equipo" : "jugador"
  const { isAuthenticated, isLoading: abriendoSesion } = useAuth()
  const { data: torneo, isLoading } = useTournament(id)
  const esMlbb = usesPlayerIds(torneo?.game)
  const { data: tablero } = useAgentBoard(id, esMlbb)
  usePageTitle(torneo ? `Sin equipo en ${torneo.name}` : "Buscar equipo")

  if (abriendoSesion || isLoading) return <LoadingTournament />
  if (!isAuthenticated) {
    return <Navigate to={`/login?next=${encodeURIComponent(`/torneo/${id}/sin-equipo${lado === "equipo" ? "?lado=equipo" : ""}`)}`} replace />
  }
  if (!torneo || !id) {
    return (
      <Vacio titulo="No encontramos ese torneo">
        <Link to="/torneos" className="btn btn-aji escalon">Ver todos los torneos</Link>
      </Vacio>
    )
  }
  if (!esMlbb) {
    return (
      <Vacio titulo="Solo en Mobile Legends" texto="Buscar equipo está en los torneos de Mobile Legends.">
        <Link to={`/torneo/${id}`} className="btn btn-aji escalon">Volver al torneo</Link>
      </Vacio>
    )
  }

  return (
    <main className="min-h-screen bg-noche-950 pb-24">
      <div className="mx-auto max-w-[1100px] px-4 pt-6 sm:px-6 sm:pt-8">
        <nav aria-label="Volver">
          <Link to={`/torneo/${id}`} className="btn btn-borde escalon px-4 sm:px-6">
            <ArrowLeft className="h-5 w-5" /> Volver al torneo
          </Link>
        </nav>

        <h1 className="titular mt-8 text-[clamp(3rem,8vw,5.5rem)]">¿No tienes equipo completo?</h1>
        <p className="mt-3 text-lg text-noche-100">{torneo.name}</p>
        {tablero && <Conteo tablero={tablero} />}
        {tablero && !tablero.open && (
          <p role="status" className="escalon mt-6 bg-noche-900 p-4 text-lg text-noche-100">
            Las inscripciones de este torneo están cerradas. Si quedaste sin equipo, el organizador puede armar un equipo mixto contigo.
          </p>
        )}

        <Selector
          titulo="Qué necesitas"
          opciones={[
            { valor: "jugador", texto: "Busco equipo" },
            { valor: "equipo", texto: "Me faltan jugadores" },
          ]}
          valor={lado}
          onCambio={(valor) => setParams(valor === "equipo" ? { lado: "equipo" } : {}, { replace: true })}
          className="mt-10 border-b-2 border-noche-800 pb-3 text-lg"
        />

        <div className="pt-8">
          {lado === "jugador" ? (
            <BuscoEquipo torneo={torneo} tablero={tablero} />
          ) : (
            <FaltanJugadores torneo={torneo} />
          )}
        </div>
      </div>
    </main>
  )
}

function Conteo({ tablero }: { tablero: AgentBoard }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      <span className="mr-2 text-lg font-semibold text-sal">
        {tablero.total === 1 ? "1 jugador busca equipo" : `${tablero.total} jugadores buscan equipo`}
      </span>
      {ROLES.map((rol) => (
        <span key={rol.valor} className="flex items-center gap-1.5 bg-noche-800 px-3 py-1 text-base text-noche-100">
          <IconoRol rol={rol.valor} className="h-4 w-4" /> {rol.texto} <span className="font-bold tabular-nums text-maiz-500">{tablero.counts[rol.valor] ?? 0}</span>
        </span>
      ))}
    </div>
  )
}

/* ---------------------------- Lado del jugador ---------------------------- */

function BuscoEquipo({ torneo, tablero }: { torneo: TournamentOne; tablero?: AgentBoard }) {
  const ficha = tablero?.me ?? null
  const [editando, setEditando] = useState(false)

  if (ficha?.status === "placed" && ficha.team) {
    return (
      <Seccion titulo={`¡Ya estás en ${ficha.team.name}!`}>
        <p className="text-lg text-noche-100">Capitán: {ficha.team.captain}. Escríbele para ponerse de acuerdo con los horarios.</p>
        {ficha.team.phone && <BotonWhatsapp celular={ficha.team.phone} texto="Escribir al capitán" mensaje={`Hola, ya estoy en ${ficha.team.name} para ${torneo.name}. ¿Cuándo jugamos?`} />}
      </Seccion>
    )
  }

  const activa = ficha?.status === "looking"
  return (
    <div className="space-y-14">
      {activa && !editando ? (
        <Seccion titulo="Tu ficha está publicada">
          <p className="text-lg text-noche-100">
            {textoRol(ficha.role)}
            {ficha.secondaryRole && ` (también ${textoRol(ficha.secondaryRole)})`} · {textoRango(ficha.rank)} · ID {ficha.playerId}
          </p>
          <p className="text-base text-noche-200">Los capitanes te ven en la lista y pueden invitarte. Tú también puedes postularte a los equipos de abajo.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setEditando(true)} className="btn btn-borde escalon">Cambiar mi ficha</button>
            <DejarDeBuscar torneo={torneo._id} />
          </div>
        </Seccion>
      ) : (
        <Ficha torneo={torneo._id} ficha={ficha} abierto={!!tablero?.open} onListo={() => setEditando(false)} />
      )}

      {ficha && <MisSolicitudes ficha={ficha} torneo={torneo.name} />}

      <Posts torneo={torneo._id} posts={tablero?.posts ?? []} ficha={activa ? ficha : null} abierto={!!tablero?.open} />
    </div>
  )
}

function Ficha({ torneo, ficha, abierto, onListo }: { torneo: string; ficha: MyCard | null; abierto: boolean; onListo: () => void }) {
  const inicial = splitPlayerId(ficha?.playerId ?? "")
  const [rol, setRol] = useState<Rol | null>(ficha?.role ?? null)
  const [respaldo, setRespaldo] = useState<Rol | null>(ficha?.secondaryRole ?? null)
  const [rango, setRango] = useState<Rango | "">(ficha?.rank ?? "")
  const [cuenta, setCuenta] = useState(inicial.id)
  const [servidor, setServidor] = useState(inicial.server)
  const [nota, setNota] = useState(ficha?.note ?? "")
  const [intento, setIntento] = useState(false)
  const { mutate: guardar, isPending } = useSaveCard()

  const playerId = joinPlayerId(cuenta, servidor)
  const idValido = isPlayerId(playerId)
  const { data: jugador } = usePlayerName(playerId, idValido)
  const faltan = [!rol && "tu rol", !rango && "tu rango", !idValido && "tu ID con servidor"].filter(Boolean) as string[]

  return (
    <Seccion titulo="Busco equipo" texto="Llénala una vez: los capitanes te encuentran por tu rol. Tu celular sale de tu cuenta y solo lo ve el equipo que te acepte.">
      <form
        className="space-y-8"
        onSubmit={(event) => {
          event.preventDefault()
          setIntento(true)
          if (faltan.length || !rol || !rango) return
          guardar(
            { tournament: torneo, role: rol, secondaryRole: respaldo, rank: rango, playerId, note: nota.trim() },
            { onSuccess: onListo },
          )
        }}
      >
        <Pregunta titulo="¿Qué rol juegas?">
          <Pildoras valor={rol} onCambio={(valor) => { setRol(valor); if (valor === respaldo) setRespaldo(null) }} />
        </Pregunta>
        <Pregunta titulo="Rol de respaldo" ayuda="Opcional. Te ayuda a entrar en más equipos.">
          <Pildoras valor={respaldo} quitar={rol} opcional onCambio={setRespaldo} />
        </Pregunta>
        <Pregunta titulo="¿En qué rango estás?">
          <SelectPublico valor={rango} onCambio={(valor) => setRango(valor as Rango)} opciones={RANGOS} placeholder="Elige tu rango" etiqueta="Rango" className="max-w-sm" />
        </Pregunta>
        <Pregunta titulo="Tu ID de Mobile Legends" ayuda="Está en tu perfil del juego: el número largo y, entre paréntesis, el servidor.">
          <div className="flex max-w-md gap-3">
            <input inputMode="numeric" placeholder="ID" value={cuenta} onChange={(event) => setCuenta(event.target.value.replace(/\D/g, ""))} className={cn(CAMPO, "flex-[3]")} aria-label="ID" />
            <input inputMode="numeric" placeholder="Servidor" value={servidor} onChange={(event) => setServidor(event.target.value.replace(/\D/g, ""))} className={cn(CAMPO, "flex-[2]")} aria-label="Servidor" />
          </div>
          {idValido && jugador?.status === "found" && (
            <p className="mt-2 flex items-center gap-2 text-base text-sal"><Check className="h-5 w-5 text-maiz-500" /> {jugador.name}</p>
          )}
          {idValido && jugador?.status === "missing" && <p className="mt-2 text-base text-maiz-500">No encontramos ese ID. Revisa el número y el servidor.</p>}
        </Pregunta>
        <Pregunta titulo="Algo más" ayuda="Opcional. Por ejemplo, tus horarios o tus héroes.">
          <input maxLength={140} value={nota} onChange={(event) => setNota(event.target.value)} className={CAMPO} placeholder="Juego de noche, main Fanny" />
        </Pregunta>

        {intento && faltan.length > 0 && <p role="alert" className="text-base text-aji-300">Falta {faltan.join(", ")}.</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isPending || !abierto} className="btn btn-aji escalon">
            {isPending ? "Guardando" : ficha?.status === "looking" ? "Guardar cambios" : "Publicar mi ficha"}
          </button>
          {ficha?.status === "looking" && <button type="button" onClick={onListo} className="btn btn-borde escalon">Cancelar</button>}
        </div>
      </form>
    </Seccion>
  )
}

function DejarDeBuscar({ torneo }: { torneo: string }) {
  const { mutate, isPending } = useWithdrawCard()
  return (
    <button type="button" disabled={isPending} onClick={() => mutate(torneo)} className="btn btn-borde escalon">
      {isPending ? "Quitando" : "Ya no busco equipo"}
    </button>
  )
}

function MisSolicitudes({ ficha, torneo }: { ficha: MyCard; torneo: string }) {
  const { user } = useAuth()
  const { mutate: aceptar, isPending: aceptando } = useAcceptRequest()
  const { mutate: rechazar, isPending: rechazando } = useDeclineRequest()
  const visibles = ficha.requests.filter((item) => item.status === "pending" || item.status === "accepted")
  if (!visibles.length) return null

  return (
    <Seccion titulo="Tus invitaciones y postulaciones">
      <ul className="grid gap-3 sm:grid-cols-2">
        {visibles.map((item) => (
          <li key={item._id} className="escalon flex flex-col gap-3 bg-noche-900 p-4">
            <EquipoMini nombre={item.team?.name ?? "Equipo"} imagen={item.team?.image} detalle={item.team ? `Capitán: ${item.team.captain}` : ""} />
            {item.status === "accepted" ? (
              item.phone && <BotonWhatsapp celular={item.phone} texto="Escribir al capitán" mensaje={`Hola, soy ${user?.firstName ?? ""}. Ya estoy en ${item.team?.name ?? "tu equipo"} para ${torneo}. ¿Cuándo jugamos?`} />
            ) : item.kind === "invite" ? (
              <>
                <p className="text-base text-maiz-500">Te invitaron a su equipo</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={aceptando} onClick={() => aceptar(item._id)} className="btn btn-aji escalon">Aceptar</button>
                  <button type="button" disabled={rechazando} onClick={() => rechazar(item._id)} className="btn btn-borde escalon">No, gracias</button>
                </div>
                {item.phone && <BotonWhatsapp celular={item.phone} texto="Preguntarle antes" borde mensaje={`Hola, soy ${user?.firstName ?? ""}. Vi tu invitación a ${item.team?.name ?? "tu equipo"} para ${torneo} en Dime Legends.`} />}
              </>
            ) : (
              <>
                <p className="text-base text-noche-200">Te postulaste. El capitán decide.</p>
                <button type="button" disabled={rechazando} onClick={() => rechazar(item._id)} className="btn btn-borde escalon self-start">Cancelar postulación</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </Seccion>
  )
}

function Posts({ torneo, posts, ficha, abierto }: { torneo: string; posts: TeamPost[]; ficha: MyCard | null; abierto: boolean }) {
  const { mutate: postular, isPending, variables } = useApply()
  const pendientes = new Set(
    (ficha?.requests ?? []).filter((item) => item.status === "pending").map((item) => item.team?._id),
  )
  // Primero los equipos que buscan tu rol.
  const mios = (post: TeamPost) => !!ficha && sirvePara(ficha, post.roles)
  const ordenados = [...posts].sort((a, b) => Number(mios(b)) - Number(mios(a)))

  return (
    <Seccion
      titulo="Equipos que buscan jugadores"
      texto={ficha ? "Postúlate con un toque. Si el capitán te acepta, ves su WhatsApp." : "Publica tu ficha arriba para poder postularte."}
    >
      {ordenados.length === 0 ? (
        <p className="text-lg text-noche-200">Todavía ningún equipo publicó que le faltan jugadores.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {ordenados.map((post) => {
            const enviada = pendientes.has(post.team._id)
            return (
              <li key={post._id} className={cn("escalon flex flex-col gap-3 bg-noche-900 p-4", mios(post) && "outline outline-2 -outline-offset-2 outline-maiz-500")}>
                <EquipoMini nombre={post.team.name} imagen={post.team.image} detalle={`Capitán: ${post.team.captain} · ${post.team.players} jugadores`} />
                <div className="flex flex-wrap items-center gap-2 text-lg text-sal">
                  Les falta:
                  {post.roles.map((rol, i) => (
                    <span key={`${rol}-${i}`} className="flex items-center gap-1.5 bg-noche-800 px-2.5 py-1 font-semibold">
                      <IconoRol rol={rol} className="h-4 w-4" /> {textoRol(rol)}
                    </span>
                  ))}
                </div>
                {post.note && <p className="text-base text-noche-200">{post.note}</p>}
                <button
                  type="button"
                  disabled={!ficha || enviada || !abierto || (isPending && variables?.team === post.team._id)}
                  onClick={() => postular({ tournament: torneo, team: post.team._id })}
                  className="btn btn-aji escalon self-start"
                >
                  {enviada ? "Ya te postulaste" : "Postularme"}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Seccion>
  )
}

/* ---------------------------- Lado del capitán ---------------------------- */

function FaltanJugadores({ torneo }: { torneo: TournamentOne }) {
  const { data: equipos = [], isLoading } = useMyTeams()
  const mios = equipos.filter((equipo) => equipo.relation === "owner")
  const [elegido, setElegido] = useState<string | null>(null)
  const equipoId = elegido ?? mios[0]?._id ?? null

  if (isLoading) return <p role="status" className="text-lg text-noche-200">Cargando tus equipos...</p>
  if (mios.length === 0) {
    const volver = `/torneo/${torneo._id}/sin-equipo?lado=equipo`
    return (
      <Seccion titulo="Primero crea tu equipo" texto="Crea tu equipo con los jugadores que ya tienes. Después vuelves aquí y publicas qué roles te faltan.">
        <Link to={`/admin/equipos?nuevo=1&juego=mlbb&minimo=1&next=${encodeURIComponent(volver)}`} className="btn btn-aji escalon self-start">Crear equipo</Link>
      </Seccion>
    )
  }

  return (
    <div className="space-y-10">
      {mios.length > 1 && (
        <Pregunta titulo="¿Con qué equipo?">
          <div className="flex flex-wrap gap-2">
            {mios.map((equipo) => (
              <button
                key={equipo._id}
                type="button"
                aria-pressed={equipo._id === equipoId}
                onClick={() => setElegido(equipo._id)}
                className={cn("escalon px-4 py-2 text-lg font-semibold", equipo._id === equipoId ? "bg-maiz-500 text-noche-950" : "bg-noche-800 text-sal hover:bg-noche-700")}
              >
                {equipo.name}
              </button>
            ))}
          </div>
        </Pregunta>
      )}
      {equipoId && <PanelCapitan key={equipoId} torneo={torneo._id} nombreTorneo={torneo.name} equipo={equipoId} />}
    </div>
  )
}

function PanelCapitan({ torneo, nombreTorneo, equipo }: { torneo: string; nombreTorneo: string; equipo: string }) {
  const { data: vista, isLoading } = useCaptainView(torneo, equipo)
  if (isLoading || !vista) return <p role="status" className="text-lg text-noche-200">Cargando tu equipo...</p>

  return (
    <div className="space-y-14">
      <Post torneo={torneo} equipo={equipo} roles={vista.post?.open ? vista.post.roles : []} nota={vista.post?.note ?? ""} abierto={vista.open} jugadores={vista.team.players} />
      <Solicitudes solicitudes={vista.requests} equipo={vista.team.name} torneo={nombreTorneo} />
      <Disponibles torneo={torneo} equipo={equipo} agentes={vista.agents} solicitudes={vista.requests} buscados={vista.post?.open ? vista.post.roles : []} abierto={vista.open} />
    </div>
  )
}

function Post({ torneo, equipo, roles, nota, abierto, jugadores }: { torneo: string; equipo: string; roles: Puesto[]; nota: string; abierto: boolean; jugadores: number }) {
  const [pedidos, setPedidos] = useState<Puesto[]>(roles)
  const [texto, setTexto] = useState(nota)
  const { mutate: guardar, isPending } = useSaveTeamSearch()
  const cuantos = (rol: Puesto) => pedidos.filter((item) => item === rol).length
  const titulares = pedidos.filter((item) => item !== "sub").length
  // Hasta cuatro titulares y un suplente.
  const puedeSumar = (rol: Puesto) => (rol === "sub" ? cuantos("sub") < 1 : titulares < 4)
  const sumar = (rol: Puesto) => puedeSumar(rol) && setPedidos([...pedidos, rol])
  const restar = (rol: Puesto) => {
    const i = pedidos.indexOf(rol)
    if (i >= 0) setPedidos(pedidos.filter((_, j) => j !== i))
  }
  const publicado = roles.length > 0

  return (
    <Seccion
      titulo={publicado ? `Tu post: les falta ${rolesQueFaltan(roles)}` : "¿Qué roles te faltan?"}
      texto={publicado ? "Tu equipo sale en la lista y los jugadores sueltos pueden postularse." : `Tu equipo tiene ${jugadores} ${jugadores === 1 ? "jugador" : "jugadores"}. Marca lo que falta y publícalo: los sueltos se postulan con un toque.`}
    >
      <ul className="grid max-w-xl gap-2">
        {PUESTOS.map((rol) => (
          <li key={rol.valor} className="flex items-center justify-between bg-noche-900 px-4 py-2">
            <span className="flex items-center gap-3 text-lg text-sal">
              <IconoRol rol={rol.valor} conFondo />
              <span>
              {rol.texto}
              {rol.valor === "sub" && <span className="block text-sm text-noche-200">Sexto jugador, de cualquier rol</span>}
              </span>
            </span>
            <span className="flex items-center gap-3">
              <button type="button" aria-label={`Uno menos de ${rol.texto}`} onClick={() => restar(rol.valor)} disabled={!cuantos(rol.valor)} className="grid h-10 w-10 place-items-center bg-noche-800 text-sal disabled:opacity-40"><Minus className="h-5 w-5" /></button>
              <span className="w-6 text-center text-xl font-bold tabular-nums text-maiz-500">{cuantos(rol.valor)}</span>
              <button type="button" aria-label={`Uno más de ${rol.texto}`} onClick={() => sumar(rol.valor)} disabled={!puedeSumar(rol.valor)} className="grid h-10 w-10 place-items-center bg-noche-800 text-sal disabled:opacity-40"><Plus className="h-5 w-5" /></button>
            </span>
          </li>
        ))}
      </ul>
      <input maxLength={140} value={texto} onChange={(event) => setTexto(event.target.value)} className={cn(CAMPO, "max-w-xl")} placeholder="Opcional: jugamos de noche, buscamos Mítico o más" aria-label="Nota del post" />
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={isPending || !abierto || (!publicado && pedidos.length === 0)} onClick={() => guardar({ tournament: torneo, team: equipo, roles: pedidos, note: texto.trim() })} className="btn btn-aji escalon">
          {isPending ? "Guardando" : publicado ? "Guardar cambios" : "Publicar"}
        </button>
        {publicado && (
          <button type="button" disabled={isPending} onClick={() => { setPedidos([]); guardar({ tournament: torneo, team: equipo, roles: [] }) }} className="btn btn-borde escalon">
            Ya no buscamos
          </button>
        )}
      </div>
    </Seccion>
  )
}

function Solicitudes({ solicitudes, equipo, torneo }: { solicitudes: TeamRequest[]; equipo: string; torneo: string }) {
  const { mutate: aceptar, isPending: aceptando } = useAcceptRequest()
  const { mutate: rechazar, isPending: rechazando } = useDeclineRequest()
  const visibles = solicitudes.filter((item) => item.status === "pending" || item.status === "accepted")
  if (!visibles.length) return null

  return (
    <Seccion titulo="Solicitudes">
      <ul className="grid gap-3 sm:grid-cols-2">
        {visibles.map((item) => (
          <li key={item._id} className="escalon flex flex-col gap-3 bg-noche-900 p-4">
            {item.agent && <Jugador agente={item.agent} />}
            {item.status === "accepted" ? (
              <>
                <p className="text-base text-maiz-500">Ya está en tu equipo · ID {item.playerId}</p>
                {item.phone && <BotonWhatsapp celular={item.phone} texto="Escribirle" mensaje={`Hola ${item.agent?.name ?? ""}, ya estás en ${equipo} para ${torneo}. ¿Cuándo jugamos?`} />}
              </>
            ) : item.kind === "application" ? (
              <>
                <p className="text-base text-maiz-500">Se postuló a tu equipo</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={aceptando} onClick={() => aceptar(item._id)} className="btn btn-aji escalon">Aceptar</button>
                  <button type="button" disabled={rechazando} onClick={() => rechazar(item._id)} className="btn btn-borde escalon">Rechazar</button>
                </div>
                {item.phone && <BotonWhatsapp celular={item.phone} texto="Hablarle antes" borde mensaje={`Hola ${item.agent?.name ?? ""}, vi que te postulaste a ${equipo} para ${torneo} en Dime Legends.`} />}
              </>
            ) : (
              <>
                <p className="text-base text-noche-200">Lo invitaste. Esperando su respuesta.</p>
                <button type="button" disabled={rechazando} onClick={() => rechazar(item._id)} className="btn btn-borde escalon self-start">Cancelar invitación</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </Seccion>
  )
}

function Disponibles({ torneo, equipo, agentes, solicitudes, buscados, abierto }: { torneo: string; equipo: string; agentes: PublicAgent[]; solicitudes: TeamRequest[]; buscados: Puesto[]; abierto: boolean }) {
  const [filtro, setFiltro] = useState<Rol | "todos" | "buscados">(buscados.length ? "buscados" : "todos")
  const { mutate: invitar, isPending, variables } = useInvite()
  const abiertas = new Map(solicitudes.filter((item) => item.status === "pending").map((item) => [item.agent?._id, item.kind]))
  const lista = agentes.filter((agente) =>
    filtro === "todos" ? true : filtro === "buscados" ? sirvePara(agente, buscados) : sirvePara(agente, [filtro]),
  )

  return (
    <Seccion titulo="Jugadores sin equipo" texto="Invita con un toque. Cuando acepte, ves su WhatsApp y su ID.">
      <SelectPublico
        valor={filtro}
        onCambio={(valor) => setFiltro(valor as typeof filtro)}
        opciones={[...(buscados.length ? [{ valor: "buscados", texto: "Los que me faltan" }] : []), { valor: "todos", texto: "Todos los roles" }, ...ROLES]}
        placeholder="Filtrar por rol"
        etiqueta="Filtrar por rol"
        className="max-w-xs"
      />
      {lista.length === 0 ? (
        <p className="text-lg text-noche-200">{agentes.length ? "Nadie de ese rol busca equipo por ahora." : "Todavía nadie busca equipo en este torneo."}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {lista.map((agente) => {
            const abierta = abiertas.get(agente._id)
            return (
              <li key={agente._id} className="escalon flex flex-col gap-3 bg-noche-900 p-4">
                <Jugador agente={agente} />
                <button
                  type="button"
                  disabled={!!abierta || !abierto || (isPending && variables?.agent === agente._id)}
                  onClick={() => invitar({ tournament: torneo, team: equipo, agent: agente._id })}
                  className="btn btn-aji escalon self-start"
                >
                  {abierta === "invite" ? "Invitado" : abierta === "application" ? "Se postuló: míralo arriba" : "Invitar"}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Seccion>
  )
}

/* -------------------------------- Piezas -------------------------------- */

function Jugador({ agente }: { agente: PublicAgent }) {
  return (
    <div className="flex gap-3">
      <div className="min-w-0">
      <p className="text-xl font-bold text-sal">{agente.name}</p>
      <p className="text-base text-noche-100">
        <span className="inline-flex items-center gap-1 font-semibold text-maiz-500"><IconoRol rol={agente.role} className="h-4 w-4" /> {textoRol(agente.role)}</span>
        {agente.secondaryRole && ` · también ${textoRol(agente.secondaryRole)}`} · {textoRango(agente.rank)}
      </p>
      {agente.note && <p className="mt-1 text-base text-noche-200">{agente.note}</p>}
      </div>
    </div>
  )
}

function EquipoMini({ nombre, imagen, detalle }: { nombre: string; imagen?: string | null; detalle: string }) {
  return (
    <div className="flex items-center gap-3">
      <EscudoEquipo nombre={nombre} imagen={imagen ?? null} className="h-12 w-12 shrink-0 text-xl" />
      <div className="min-w-0">
        <p className="break-words text-xl font-bold text-sal">{nombre}</p>
        {detalle && <p className="text-base text-noche-200">{detalle}</p>}
      </div>
    </div>
  )
}

function BotonWhatsapp({ celular, texto, mensaje, borde }: { celular: string; texto: string; mensaje?: string; borde?: boolean }) {
  return (
    <a href={enlaceWhatsapp(celular, mensaje)} target="_blank" rel="noreferrer" className={cn("btn escalon self-start", borde ? "btn-borde" : "btn-aji")}>
      <FaWhatsapp className="h-6 w-6" /> {texto}
    </a>
  )
}

function Pildoras({ valor, onCambio, quitar, opcional }: { valor: Rol | null; onCambio: (valor: Rol | null) => void; quitar?: Rol | null; opcional?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ROLES.filter((rol) => rol.valor !== quitar).map((rol) => (
        <button
          key={rol.valor}
          type="button"
          aria-pressed={valor === rol.valor}
          onClick={() => onCambio(opcional && valor === rol.valor ? null : rol.valor)}
          className={cn("escalon flex items-center gap-2 px-4 py-2 text-lg font-semibold transition-colors duration-150", valor === rol.valor ? "bg-maiz-500 text-noche-950" : "bg-noche-800 text-sal hover:bg-noche-700")}
        >
          <IconoRol rol={rol.valor} className={valor === rol.valor ? "text-noche-950" : undefined} />
          {rol.texto}
        </button>
      ))}
    </div>
  )
}

function Seccion({ titulo, texto, children }: { titulo: string; texto?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <div>
        <h2 className="titular text-4xl">{titulo}</h2>
        {texto && <p className="mt-2 max-w-prose text-lg text-noche-100">{texto}</p>}
      </div>
      {children}
    </section>
  )
}

function Pregunta({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xl font-semibold text-sal">{titulo}</p>
      {ayuda && <p className="mt-1 text-base text-noche-200">{ayuda}</p>}
      <div className="mt-3">{children}</div>
    </div>
  )
}

function Vacio({ titulo, texto, children }: { titulo: string; texto?: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-noche-950 px-4 text-center">
      <h1 className="titular text-6xl">{titulo}</h1>
      {texto && <p className="mt-4 text-lg text-noche-100">{texto}</p>}
      <div className="mt-8">{children}</div>
    </main>
  )
}

export default SinEquipoPage
