import { useState } from "react"
import { ChevronDown, Star } from "lucide-react"
import type { GameHistory, PlayerTotals, PublicGame } from "@/app/api/broadcast/games.types"
import { useHeroes } from "@/broadcast/feed"
import { formatClock, SIDES, type HeroCard } from "@/broadcast/types"
import Aparece from "@/components/motion/Aparece"
import { partesFecha } from "@/lib/torneo"
import { cn } from "@/lib/utils"
import EscudoEquipo from "./EscudoEquipo"

const PRIMEROS = 10
const PARTIDAS = 8

/** Ranking de jugadores, héroes más usados y partidas del torneo. */
function EstadisticasTorneo({ historial }: { historial: GameHistory }) {
  const heroes = useHeroes()
  const [todos, setTodos] = useState(false)
  const [todas, setTodas] = useState(false)
  const usados = historial.heroes.filter((heroe) => heroe.picks > 0).slice(0, 12)
  const jugadores = todos ? historial.players : historial.players.slice(0, PRIMEROS)
  const partidas = todas ? historial.games : historial.games.slice(0, PARTIDAS)

  return (
    <div className="space-y-14">
      {historial.players.length > 0 && (
        <section>
          <h2 className="titular text-4xl">Mejores jugadores</h2>
          <p className="mt-2 text-lg text-noche-200">Ordenados por KDA: kills más asistencias, entre muertes.</p>
          <ol className="mt-5 space-y-1">
            {jugadores.map((jugador, i) => (
              <li key={`${jugador.team.id}-${jugador.player}`}><Jugador jugador={jugador} puesto={i + 1} /></li>
            ))}
          </ol>
          {!todos && historial.players.length > PRIMEROS && (
            <button type="button" onClick={() => setTodos(true)} className="btn btn-borde escalon mt-5">Ver los {historial.players.length} jugadores</button>
          )}
        </section>
      )}

      {usados.length > 0 && (
        <section>
          <h2 className="titular text-4xl">Héroes más usados</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {usados.map((total, i) => {
              const heroe = heroes.map.get(total.slug)
              return (
                <li key={total.slug}>
                  <Aparece retraso={Math.min(i, 7) * 0.04} className="escalon flex h-full items-center gap-3 bg-noche-900 p-3">
                    <Icono heroe={heroe} className="h-14 w-14" />
                    <span className="min-w-0">
                      <span className="block truncate text-lg font-bold">{heroe?.name ?? total.slug}</span>
                      <span className="block text-sm text-noche-200">
                        {total.picks === 1 ? "1 partida" : `${total.picks} partidas`}, {Math.round((total.wins / total.picks) * 100)}% ganadas
                      </span>
                    </span>
                  </Aparece>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section>
        <h2 className="titular text-4xl">Resultados partida por partida</h2>
        <ul className="mt-5 space-y-3">
          {partidas.map((partida) => <li key={partida.id}><Partida partida={partida} heroes={heroes.map} /></li>)}
        </ul>
        {!todas && historial.games.length > PARTIDAS && (
          <button type="button" onClick={() => setTodas(true)} className="btn btn-borde escalon mt-5">Ver las {historial.games.length} partidas</button>
        )}
      </section>
    </div>
  )
}

function Icono({ heroe, className }: { heroe?: HeroCard; className: string }) {
  return (
    <span className={cn("block shrink-0 overflow-hidden bg-noche-800", className)}>
      {heroe && <img src={heroe.iconUrl} alt="" loading="lazy" className="h-full w-full object-cover" />}
    </span>
  )
}

function Jugador({ jugador, puesto }: { jugador: PlayerTotals; puesto: number }) {
  const primero = puesto === 1
  const suave = primero ? "text-noche-900" : "text-noche-200"
  return (
    <div className={cn("grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[2.5rem_minmax(0,1fr)_7rem_8rem_5rem]", primero ? "bg-maiz-500 text-noche-950" : "bg-noche-900")}>
      <span className={cn("font-marcador text-4xl leading-none", !primero && "text-maiz-500")}>{puesto}</span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-lg font-bold">
          <span className="truncate">{jugador.player}</span>
          {jugador.mvps > 0 && (
            <span className={cn("flex shrink-0 items-center gap-1 text-sm", suave)}>
              <Star className="h-4 w-4 fill-current" aria-hidden /> {jugador.mvps} MVP
            </span>
          )}
        </span>
        <span className={cn("block truncate text-sm", suave)}>{jugador.team.name}</span>
      </span>
      <span className={cn("text-sm max-sm:hidden", suave)}>{jugador.games === 1 ? "1 partida" : `${jugador.games} partidas`}</span>
      <span className="tabular-nums max-sm:hidden">{jugador.kills} / {jugador.deaths} / {jugador.assists}</span>
      <span className="text-right">
        <span className="block text-2xl font-extrabold leading-none tabular-nums">{jugador.kda.toFixed(1)}</span>
        <span className={cn("text-sm", suave)}>KDA</span>
      </span>
    </div>
  )
}

function Partida({ partida, heroes }: { partida: PublicGame; heroes: Map<string, HeroCard> }) {
  const { dia, mes } = partesFecha(partida.playedAt)
  return (
    <details className="escalon group bg-noche-900">
      <summary className="foco grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 py-4 transition-colors duration-150 hover:bg-noche-800 sm:px-6 [&::-webkit-details-marker]:hidden">
        <Lado partida={partida} lado="blue" />
        <span className="text-center">
          <span className="block whitespace-nowrap font-display text-3xl font-extrabold leading-none tabular-nums">{partida.kills.blue + partida.kills.red > 0 ? `${partida.kills.blue} - ${partida.kills.red}` : "vs"}</span>
          <span className="mt-1 flex items-center justify-center gap-1 text-sm text-noche-200">
            {dia} {mes} <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden />
          </span>
        </span>
        <Lado partida={partida} lado="red" />
      </summary>
      <div className="grid gap-8 border-t-2 border-noche-800 px-4 py-5 sm:px-6 md:grid-cols-2">
        {SIDES.map((lado) => (
          <div key={lado} className="min-w-0">
            <h3 className="font-bold">{partida[lado].name}</h3>
            <ul className="mt-2">
              {partida.players.filter((fila) => fila.side === lado).map((fila, i) => (
                <li key={i} className="flex items-center gap-3 py-1.5">
                  <Icono heroe={fila.heroSlug ? heroes.get(fila.heroSlug) : undefined} className="h-10 w-10" />
                  <span className="min-w-0 flex-1 truncate">{fila.name}</span>
                  {fila.mvp && <span className="shrink-0 bg-maiz-500 px-2 text-sm font-bold text-noche-950">MVP</span>}
                  <span className="shrink-0 tabular-nums">{fila.kills} / {fila.deaths} / {fila.assists}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {partida.durationSec > 0 && <p className="text-noche-200 md:col-span-2">Duró {formatClock(partida.durationSec * 1000)}</p>}
      </div>
    </details>
  )
}

function Lado({ partida, lado }: { partida: PublicGame; lado: "blue" | "red" }) {
  const equipo = partida[lado]
  const gano = partida.winner === lado
  return (
    <span className={cn("flex min-w-0 items-center gap-3", lado === "red" && "flex-row-reverse text-right")}>
      <EscudoEquipo nombre={equipo.name} imagen={equipo.image} className={cn("h-11 w-11 shrink-0 text-xl max-sm:hidden", !gano && "opacity-60")} />
      <span className="min-w-0">
        <span className={cn("line-clamp-2 font-bold leading-tight", !gano && "text-noche-300")}>{equipo.name}</span>
        {gano && <span className="text-sm font-bold text-maiz-500">Ganó</span>}
      </span>
    </span>
  )
}

export default EstadisticasTorneo
