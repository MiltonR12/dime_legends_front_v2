import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion"
import trofeo from "@/assets/imgs/arte/trofeo.webp"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"

const PASOS = [
  { titulo: "Elige tu torneo", texto: "Filtra por juego y costo, y mira cuántos cupos quedan antes de entrar.", alto: "30%" },
  { titulo: "Inscribe a tu equipo", texto: "Registra capitán y jugadores. Si tiene costo, pagas por QR y subes el comprobante.", alto: "42%" },
  { titulo: "Juega tu llave", texto: "Cada partida sale publicada con fecha, hora y rival.", alto: "54%" },
  { titulo: "Sube al podio", texto: "Resultados y premios quedan a la vista de toda la comunidad.", alto: "66%" },
]

/** De la inscripcion al podio: cada escalon se llena a medida que se baja por la pagina. */
function Escalera() {
  const ref = useRef<HTMLElement>(null)
  const quieto = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const avance = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  const trofeoY = useTransform(avance, [0.74, 0.92], ["60%", "0%"])
  const trofeoVisible = useTransform(avance, [0.74, 0.84], [0, 1])

  return (
    <section ref={ref} className={quieto ? "bg-noche-950" : "bg-noche-950 lg:h-[290vh]"}>
      {/* Escritorio: escena fija que avanza con el scroll */}
      <div className="hidden h-screen min-h-[620px] overflow-hidden lg:sticky lg:top-0 lg:block">
        <div className="relative mx-auto h-full max-w-[1320px] px-6">
          <Titular
            lineas={["De la inscripción", "al podio"]}
            className="absolute left-6 top-[14vh] text-[clamp(4rem,7vw,6.5rem)]"
          />
          <ol className="absolute inset-x-6 bottom-0 top-0 flex items-end">
            {PASOS.map((paso, i) => (
              <Escalon key={paso.titulo} paso={paso} indice={i} avance={avance} lleno={Boolean(quieto)} />
            ))}
          </ol>
          <motion.img
            src={trofeo}
            alt=""
            loading="lazy"
            className="absolute bottom-[66%] right-6 h-[27%] w-[calc((100%-3rem)/4)] object-contain object-bottom"
            style={quieto ? undefined : { y: trofeoY, opacity: trofeoVisible }}
          />
        </div>
      </div>

      {/* Movil y tablet: la escalera se recorre hacia abajo */}
      <div className="px-4 py-20 sm:px-6 lg:hidden">
        <Titular lineas={["De la inscripción", "al podio"]} className="text-[clamp(3.25rem,15vw,5.5rem)]" />
        <ol className="mt-10">
          {PASOS.map(({ titulo, texto }, i) => (
            <li key={titulo} style={{ marginLeft: `${i * 7}%` }}>
              <Aparece desde="izquierda" retraso={0.05}>
                <div className={`p-5 text-noche-950 ${i === PASOS.length - 1 ? "bg-maiz-500" : "bg-aji-500"} ${i ? "border-t-4 border-noche-950" : ""}`}>
                  <h3 className="titular text-3xl">{titulo}</h3>
                  <p className="mt-2 font-medium">{texto}</p>
                </div>
              </Aparece>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

type EscalonProps = { paso: (typeof PASOS)[number]; indice: number; avance: MotionValue<number>; lleno: boolean }

function Escalon({ paso, indice, avance, lleno }: EscalonProps) {
  const inicio = 0.04 + indice * 0.2
  const relleno = useTransform(avance, [inicio, inicio + 0.2], [100, 0])
  // La copia oscura del texto se descubre con el relleno: siempre hay contraste
  const recorte = useTransform(relleno, (v) => `inset(${v}% 0% 0% 0%)`)
  const ultimo = indice === PASOS.length - 1

  const contenido = (
    <>
      <span className="font-marcador text-6xl leading-none">{indice + 1}</span>
      <h3 className="titular mt-3 text-[2.6rem]">{paso.titulo}</h3>
      <p className="mt-3 text-[1.0625rem] font-medium leading-snug">{paso.texto}</p>
    </>
  )

  return (
    <li className="relative flex-1 border-l-4 border-noche-950 bg-noche-800 first:border-l-0" style={{ height: paso.alto }}>
      <div className="h-full p-6 text-noche-100">{contenido}</div>
      <motion.div
        aria-hidden
        className={`absolute inset-0 p-6 text-noche-950 ${ultimo ? "bg-maiz-500" : "bg-aji-500"}`}
        style={{ clipPath: lleno ? "none" : recorte }}
      >
        {contenido}
      </motion.div>
    </li>
  )
}

export default Escalera
