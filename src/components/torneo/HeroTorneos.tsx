import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { ArrowRight, Pause, Play } from "lucide-react"
import type { ListTournament } from "@/app/api/tournament/tournament.types"
import {
  ESCENA_GENERAL,
  ETIQUETA_ESTADO,
  cuposMaximos,
  escenaTorneo,
  estadoTorneo,
  estaVigente,
  inscripcionAbierta,
  partesFecha,
  textoInscripcion,
} from "@/lib/torneo"
import { cn } from "@/lib/utils"
import Brasas from "../motion/Brasas"

const SEGUNDOS = 7
const BARRAS = 9
const SUAVE = [0.16, 1, 0.3, 1] as const

const modulo = (valor: number, total: number) => ((valor % total) + total) % total

/** El torneo mas proximo de cada genero: asi no se repite la escena. Los ya jugados solo salen si no hay otros. */
const elegirDestacados = (torneos: ListTournament[]) => {
  const vigentes = torneos.filter(estaVigente)
  const porEscena = new Map<string, ListTournament>()
  for (const torneo of vigentes.length ? vigentes : torneos) {
    const escena = escenaTorneo(torneo)
    if (!porEscena.has(escena)) porEscena.set(escena, torneo)
  }
  return [...porEscena.values()]
}

/** Recibe los torneos ya ordenados: primero los que vienen. */
function HeroTorneos({ torneos }: { torneos: ListTournament[] }) {
  const destacados = useMemo(() => elegirDestacados(torneos), [torneos])
  const total = destacados.length

  const ref = useRef<HTMLElement>(null)
  const visible = useInView(ref, { amount: 0.4 })
  const quieto = useReducedMotion()
  const [pausado, setPausado] = useState(false)
  const [atendiendo, setAtendiendo] = useState(false)

  // Contador que nunca vuelve a cero: el carrete siempre avanza en el mismo sentido
  const [paso, setPaso] = useState(0)
  const indice = total ? modulo(paso, total) : 0
  const activo = destacados[indice] as ListTournament | undefined
  const avance = useMotionValue(0)
  const gira = total > 1 && visible && !quieto && !pausado && !atendiendo

  // Se mide con el reloj y no con el delta de Motion, que recorta los cuadros lentos
  const previo = useRef(0)
  useAnimationFrame((ahora) => {
    const pasado = Math.min(ahora - previo.current, 500)
    previo.current = ahora
    if (!gira) return
    const siguiente = avance.get() + pasado / (SEGUNDOS * 1000)
    if (siguiente < 1) return avance.set(siguiente)
    avance.set(0)
    setPaso((p) => p + 1)
  })

  const irA = (destino: number) => {
    let salto = modulo(destino - indice, total)
    if (salto > total / 2) salto -= total
    avance.set(0)
    setPaso((p) => p + salto)
  }

  useEffect(() => {
    for (const torneo of destacados) new Image().src = escenaTorneo(torneo)
  }, [destacados])

  // La escena se desplaza un poco en contra del puntero
  const x = useSpring(0, { stiffness: 60, damping: 18 })
  const y = useSpring(0, { stiffness: 60, damping: 18 })
  const seguirPuntero = (e: React.PointerEvent) => {
    if (quieto || e.pointerType !== "mouse") return
    x.set((0.5 - e.clientX / window.innerWidth) * 36)
    y.set((0.5 - e.clientY / window.innerHeight) * 22)
  }

  const bajarALista = () =>
    document.getElementById("lista")?.scrollIntoView({ behavior: quieto ? "instant" : "smooth" })

  const escena = activo ? escenaTorneo(activo) : ESCENA_GENERAL

  return (
    <header
      ref={ref}
      onPointerMove={seguirPuntero}
      className="relative flex h-[100svh] max-h-[1000px] min-h-[640px] flex-col justify-end overflow-hidden bg-noche-950"
    >
      <h1 className="sr-only">Torneos</h1>

      <motion.div aria-hidden className="absolute -inset-6" style={{ x, y }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={escena}
            className="absolute inset-0 overflow-hidden"
            initial={quieto ? { opacity: 0 } : { clipPath: "inset(0% 0% 0% 100%)" }}
            animate={quieto ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            // La escena anterior espera debajo hasta que la nueva la cubre
            exit={{ opacity: 0.99, transition: { duration: 0.9 } }}
            transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.img
              src={escena}
              alt=""
              className="h-full w-full object-cover object-[78%_30%] lg:object-[60%_30%]"
              initial={{ scale: 1.18 }}
              animate={{ scale: 1.02 }}
              transition={{ duration: SEGUNDOS + 1, ease: "easeOut" }}
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-noche-950/90 via-noche-950/30 to-transparent max-lg:hidden" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-noche-950 via-noche-950/70 to-transparent lg:h-1/3 lg:via-noche-950/30" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-noche-950/80 to-transparent" />
      <Brasas cantidad={70} className="absolute inset-0 h-full w-full" />

      <Riel avance={avance} />

      <div className="relative w-full px-4 pb-14 sm:px-6 lg:pb-20 lg:pl-32 lg:pr-10">
        <div className="lg:max-w-[60vw]" onFocusCapture={() => setAtendiendo(true)} onBlurCapture={() => setAtendiendo(false)}>
          <Cambia clave={activo?._id}>
            <p className="font-display text-xl font-bold uppercase tracking-wide text-sal sm:text-2xl">
              {activo ? `${ETIQUETA_ESTADO[estadoTorneo(activo)]}, ${partesFecha(activo.dateStart).dia} ${partesFecha(activo.dateStart).mes}` : "Compite con tu equipo"}
            </p>
          </Cambia>

          <Carrete nombres={total ? destacados.map((t) => t.name) : ["Torneos"]} paso={paso} />
          {activo && <h2 className="sr-only">{activo.name}</h2>}

          <Cambia clave={activo?._id} retraso={0.06}>
            <p className="text-lg text-noche-100 sm:text-xl">
              {activo ? detalle(activo) : "Elige tu juego, revisa los cupos e inscribe a tu equipo."}
            </p>
          </Cambia>

          {activo && (
            <div className="mt-6 flex items-stretch gap-3">
              <Link to={`/torneo/${activo._id}`} className="btn btn-aji escalon">
                {estaVigente(activo) && inscripcionAbierta(activo) ? "Inscribirme" : "Ver torneo"}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <button type="button" onClick={bajarALista} className="btn btn-borde escalon">Ver todos</button>
            </div>
          )}
        </div>

        {total > 1 && (
          <div
            className="mt-8 flex items-end gap-3 xl:absolute xl:bottom-10 xl:right-10 xl:mt-0"
            onPointerEnter={(e) => e.pointerType === "mouse" && setAtendiendo(true)}
            onPointerLeave={() => setAtendiendo(false)}
          >
            {destacados.map((torneo, i) => (
              <Miniatura key={torneo._id} torneo={torneo} activa={i === indice} avance={avance} onElegir={() => irA(i)} />
            ))}
            {!quieto && (
              <button
                type="button"
                onClick={() => setPausado((p) => !p)}
                aria-label={pausado ? "Reanudar el cambio automático" : "Pausar el cambio automático"}
                className="foco escalon escalon-sm flex h-11 w-11 shrink-0 items-center justify-center bg-noche-950 text-sal transition-colors duration-150 hover:bg-maiz-500 hover:text-noche-950"
              >
                {pausado ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              </button>
            )}
          </div>
        )}
      </div>

      <div aria-hidden className="greca absolute inset-x-0 -bottom-px text-noche-900" />
    </header>
  )
}

const detalle = (torneo: ListTournament) => {
  const maximo = cuposMaximos(torneo)
  const equipos = torneo.teamsCount || 0
  const costo = torneo.payment?.amount ? `inscripción de ${textoInscripcion(torneo)}` : "inscripción gratis"
  return `${torneo.game}, ${costo}, ${maximo ? `${equipos} de ${maximo} equipos` : `${equipos} equipos`}`
}

/** Nombres que ruedan hacia arriba; el elegido queda al centro y los vecinos asoman cortados. */
function Carrete({ nombres, paso }: { nombres: string[]; paso: number }) {
  const varios = nombres.length > 1
  const lugares = varios ? [-4, -3, -2, -1, 0, 1, 2, 3, 4] : [0]
  // El cuerpo se ajusta al nombre mas largo para que ninguno se corte
  const letras = Math.max(12, ...nombres.map((nombre) => nombre.length))

  return (
    <div
      aria-hidden
      style={{ "--letras": letras } as React.CSSProperties}
      className={cn(
        "relative my-3 overflow-hidden font-display font-black uppercase leading-[1.08]",
        "text-[clamp(1.6rem,calc(90vw/var(--letras)/0.37),4.5rem)] lg:text-[clamp(2.5rem,calc(56vw/var(--letras)/0.37),min(8vw,7.5rem))]",
        varios ? "h-[2.85em]" : "h-[1.08em]",
      )}
    >
      {lugares.map((lugar) => {
        const puesto = paso + lugar
        return (
          <motion.span
            key={varios ? puesto : nombres[0]}
            className={cn("absolute inset-x-0 block h-[1.08em] truncate", varios && "top-[0.81em]")}
            initial={false}
            animate={{ y: `${lugar * 100}%`, color: lugar === 0 ? "#FF5127" : "#F6F1E7" }}
            transition={{ duration: 0.8, ease: SUAVE }}
          >
            {nombres[modulo(puesto, nombres.length)]}
          </motion.span>
        )
      })}
    </div>
  )
}

/** Texto que sale hacia arriba y entra desde abajo cuando cambia el torneo. */
function Cambia({ clave, retraso = 0, children }: { clave?: string; retraso?: number; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={clave ?? "general"}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0, transition: { duration: 0.18 } }}
          transition={{ duration: 0.4, delay: retraso, ease: SUAVE }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

type MiniaturaProps = { torneo: ListTournament; activa: boolean; avance: MotionValue<number>; onElegir: () => void }

function Miniatura({ torneo, activa, avance, onElegir }: MiniaturaProps) {
  const { dia, mes } = partesFecha(torneo.dateStart)
  return (
    <button
      type="button"
      onClick={onElegir}
      aria-pressed={activa}
      aria-label={`Mostrar ${torneo.name}`}
      className={cn(
        "foco escalon group relative shrink-0 p-[3px] transition-[width,height,background-color] duration-500 ease-out",
        activa ? "h-28 w-24 bg-aji-500 sm:h-36 sm:w-32" : "h-20 w-16 bg-noche-600 hover:bg-maiz-500 sm:h-24 sm:w-24",
      )}
    >
      <span className="escalon relative block h-full w-full overflow-hidden bg-noche-900">
        <img
          src={torneo.image || escenaTorneo(torneo)}
          alt=""
          className={cn(
            "h-full w-full object-cover object-[74%_20%] transition-[transform,filter] duration-500 group-hover:scale-110",
            !activa && "brightness-75 group-hover:brightness-100",
          )}
        />
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-noche-950 to-transparent px-2 pb-2 pt-6 text-left whitespace-nowrap font-marcador text-base leading-none text-sal sm:px-3 sm:text-2xl">
          {dia} <span className="text-maiz-500">{mes}</span>
        </span>
        {activa && <motion.span className="absolute inset-x-0 bottom-0 h-1 origin-left bg-maiz-500" style={{ scaleX: avance }} />}
      </span>
    </button>
  )
}

/** Riel lateral: lema en vertical y barras que se llenan hasta el proximo cambio. */
function Riel({ avance }: { avance: MotionValue<number> }) {
  return (
    <div aria-hidden className="absolute inset-y-0 left-0 hidden w-24 flex-col items-center justify-end gap-8 border-r border-sal/15 pb-20 lg:flex">
      <p className="rotate-180 font-display text-2xl font-bold uppercase tracking-[0.12em] text-sal [writing-mode:vertical-rl]">Entra a la llave</p>
      <div className="flex w-7 flex-col-reverse gap-1">
        {Array.from({ length: BARRAS }, (_, i) => <Barra key={i} puesto={i} avance={avance} />)}
      </div>
    </div>
  )
}

function Barra({ puesto, avance }: { puesto: number; avance: MotionValue<number> }) {
  const opacity = useTransform(avance, (v) => (v * BARRAS > puesto ? 1 : 0.25))
  return <motion.span className="h-1.5 w-full -skew-y-[24deg] bg-aji-500" style={{ opacity }} />
}

export default HeroTorneos
