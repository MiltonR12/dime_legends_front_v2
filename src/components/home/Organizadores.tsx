import { Link } from "react-router-dom"
import { CalendarPlus, ListChecks, QrCode, Swords } from "lucide-react"
import type { User } from "@/app/api/auth/auth.types"
import { createTournamentPath, isOrganizer } from "@/lib/roles"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"
import LlaveDemo from "./LlaveDemo"

const HERRAMIENTAS = [
  { icono: CalendarPlus, texto: "Publica tu torneo con fecha, reglas, premios y cupos" },
  { icono: QrCode, texto: "Cobra la inscripción con tu propio QR" },
  { icono: ListChecks, texto: "Revisa comprobantes y aprueba equipos" },
  { icono: Swords, texto: "Arma las llaves y marca a los ganadores" },
]

function Organizadores({ usuario }: { usuario: User | null }) {
  return (
    <section className="bg-noche-800 py-20 lg:py-28">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <Titular lineas={["Organiza", "el tuyo"]} className="text-[clamp(4rem,9vw,7.5rem)]" />
          <Aparece>
            <p className="mt-5 max-w-[34rem] text-lg text-noche-100">
              Tu liga del barrio, del cole o de tu comunidad, sin planillas ni capturas de pantalla perdidas.
            </p>
          </Aparece>
          <ul className="mt-8 space-y-4">
            {HERRAMIENTAS.map(({ icono: Icono, texto }, i) => (
              <li key={texto}>
                <Aparece desde="izquierda" retraso={i * 0.08}>
                  <span className="flex items-center gap-4 text-lg">
                    <span className="escalon escalon-sm flex h-12 w-12 shrink-0 items-center justify-center bg-noche-950 text-maiz-500">
                      <Icono className="h-6 w-6" />
                    </span>
                    {texto}
                  </span>
                </Aparece>
              </li>
            ))}
          </ul>
          <Aparece className="mt-9">
            <Link to={createTournamentPath(usuario)} className="btn btn-aji escalon">
              {!usuario ? "Crear cuenta y organizar" : isOrganizer(usuario) ? "Crear torneo" : "Quiero organizar"}
            </Link>
          </Aparece>
        </div>
        <Aparece desde="derecha">
          <LlaveDemo />
        </Aparece>
      </div>
    </section>
  )
}

export default Organizadores
