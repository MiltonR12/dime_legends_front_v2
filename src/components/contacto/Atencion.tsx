import { useEffect, useState } from "react"
import { Check, Copy } from "lucide-react"
import { APERTURA, CIERRE, atencion } from "@/lib/horario"
import { cn } from "@/lib/utils"
import Aparece from "../motion/Aparece"
import { CORREO, UBICACION } from "./datos"

const HORAS = Array.from({ length: 24 }, (_, hora) => hora)

/** Hora real de El Alto y una barra de 24 bloques con el tramo de atencion. */
function Atencion() {
  const [ahora, setAhora] = useState(() => new Date())
  const [copiado, setCopiado] = useState(false)
  const { hora, hh, mm, laborable, abierto, texto } = atencion(ahora)

  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!copiado) return
    const id = setTimeout(() => setCopiado(false), 2000)
    return () => clearTimeout(id)
  }, [copiado])

  // Sin permiso de portapapeles queda el enlace del correo
  const copiar = () => navigator.clipboard?.writeText(CORREO).then(() => setCopiado(true), () => undefined)

  return (
    <section aria-label="Horario, correo y ubicación" className="relative bg-aji-500 text-noche-950">
      <div aria-hidden className="greca absolute inset-x-0 -top-6 text-aji-500" />
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[auto_1fr] lg:gap-20 lg:py-20">
        <Aparece desde="izquierda">
          <p className="text-xl font-semibold sm:text-2xl">En El Alto son las</p>
          <p className="mt-3 whitespace-nowrap font-marcador text-[clamp(8rem,21vw,17rem)] leading-[0.72]">
            <time dateTime={`${hh}:${mm}`} aria-label={`${hh}:${mm}`}>
              {hh}<span className="animate-cargando">:</span>{mm}
            </time>
          </p>
        </Aparece>

        <Aparece retraso={0.12} className="min-w-0">
          <h2 className="titular text-[clamp(2.75rem,5vw,4.5rem)]">{texto}</h2>
          <p className="mt-3 text-lg font-medium sm:text-xl">Lunes a viernes, de {APERTURA}:00 a {CIERRE}:00</p>

          <div aria-hidden className="mt-6">
            <div className="flex h-12 items-end gap-[3px] sm:gap-1.5">
              {HORAS.map((h) => (
                <span
                  key={h}
                  className={cn(
                    "h-9 flex-1 bg-noche-950 transition-[height] duration-300",
                    !(laborable && h >= APERTURA && h < CIERRE) && "opacity-25",
                    h === hora && "h-12 bg-sal opacity-100",
                  )}
                />
              ))}
            </div>
            <div className="mt-1 grid grid-cols-[9fr_9fr_6fr] font-marcador text-2xl">
              <span>0</span><span>{APERTURA}</span><span>{CIERRE}</span>
            </div>
          </div>
          <p className="sr-only">{abierto ? "Ahora estamos en horario de atención." : "Ahora estamos fuera del horario de atención."}</p>

          <dl className="mt-8 grid gap-6 border-t-2 border-noche-950 pt-6 sm:grid-cols-[1.5fr_1fr] lg:grid-cols-1 xl:grid-cols-[1.5fr_1fr]">
            <div className="min-w-0">
              <dt className="font-medium">Correo</dt>
              <dd className="mt-1 flex items-center gap-3">
                <a href={`mailto:${CORREO}`} className="foco min-w-0 break-words text-lg font-bold underline-offset-4 hover:underline [overflow-wrap:anywhere] sm:text-xl">{CORREO}</a>
                <button
                  type="button"
                  onClick={copiar}
                  aria-label="Copiar el correo"
                  className="foco escalon escalon-sm flex h-12 w-12 shrink-0 items-center justify-center bg-noche-950 text-sal transition-colors duration-150 hover:bg-sal hover:text-noche-950"
                >
                  {copiado ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                </button>
                <span role="status" className="sr-only">{copiado ? "Correo copiado" : ""}</span>
              </dd>
              <dd className="mt-1">Normalmente respondemos en menos de 24 horas en días laborables.</dd>
            </div>
            <div>
              <dt className="font-medium">Ubicación</dt>
              <dd className="mt-1 text-lg font-bold sm:text-xl">{UBICACION}</dd>
            </div>
          </dl>
        </Aparece>
      </div>
    </section>
  )
}

export default Atencion
