import { Link } from "react-router-dom"
import { Facebook } from "lucide-react"
import { FaDiscord, FaWhatsapp } from "react-icons/fa"
import Aparece from "../motion/Aparece"

const COMUNIDAD = [
  {
    nombre: "WhatsApp",
    texto: "Entérate primero de cada fecha",
    url: "https://chat.whatsapp.com/LgwUb7ngTC5DYfjO5bOSyM",
    icono: <FaWhatsapp className="h-7 w-7" />,
  },
  {
    nombre: "Discord",
    texto: "Encuentra equipo y rivales",
    url: "https://discord.gg/hKjwBn7m",
    icono: <FaDiscord className="h-7 w-7" />,
  },
  {
    nombre: "Facebook",
    texto: "Resultados y anuncios",
    url: "https://www.facebook.com/DimeLegendsBolivia",
    icono: <Facebook className="h-7 w-7" />,
  },
]

const ENLACES = [
  { to: "/torneos", texto: "Torneos" },
  { to: "/sobre-nosotros", texto: "Nosotros" },
  { to: "/contacto", texto: "Contacto" },
  { to: "/register", texto: "Crear cuenta" },
]

function Footer() {
  return (
    <footer className="overflow-hidden bg-noche-900 text-sal">
      <div className="mx-auto max-w-[1320px] px-4 pt-16 sm:px-6">
        <h2 className="titular text-4xl sm:text-5xl">Únete a la comunidad</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {COMUNIDAD.map(({ nombre, texto, url, icono }, i) => (
            <li key={nombre}>
              <Aparece retraso={i * 0.08}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="foco escalon group flex items-center gap-4 bg-noche-800 p-5 transition-colors duration-150 hover:bg-aji-500 hover:text-noche-950"
                >
                  <span className="text-aji-400 transition-transform duration-200 group-hover:scale-110 group-hover:text-noche-950">{icono}</span>
                  <span>
                    <span className="block text-lg font-bold">{nombre}</span>
                    <span className="block text-noche-200 group-hover:text-noche-950">{texto}</span>
                  </span>
                </a>
              </Aparece>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col gap-4 text-noche-200 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Pie de página">
            <ul className="-mx-3 flex flex-wrap">
              {ENLACES.map(({ to, texto }) => (
                <li key={to}>
                  <Link to={to} className="block px-3 py-2 transition-colors duration-150 hover:text-maiz-500">{texto}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p>&copy; {new Date().getFullYear()} Dime Legends, El Alto, Bolivia</p>
        </div>
      </div>
      <p aria-hidden className="titular mt-8 translate-y-[12%] select-none whitespace-nowrap text-center text-[23vw] text-noche-800">
        Dime Legends
      </p>
    </footer>
  )
}

export default Footer
