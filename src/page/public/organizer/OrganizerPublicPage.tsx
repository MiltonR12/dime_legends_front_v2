import { Link, useParams } from "react-router-dom"
import { ExternalLink } from "lucide-react"
import { usePublicPage } from "@/hooks/page"
import { usePageTitle } from "@/lib/pageTitle"
import { ESCENA_GENERAL } from "@/lib/torneo"
import LoadingTournament from "@/components/loader/LoadingTournament"
import Aparece from "@/components/motion/Aparece"
import Brasas from "@/components/motion/Brasas"
import Contador from "@/components/motion/Contador"
import Titular from "@/components/motion/Titular"
import EscudoEquipo from "@/components/torneo/EscudoEquipo"
import FilaTorneo from "@/components/torneo/FilaTorneo"

/** Los enlaces los escribe el organizador: solo se aceptan direcciones web. */
const direccionSegura = (url: string) => {
  try {
    const { protocol, href } = new URL(url)
    return protocol === "https:" || protocol === "http:" ? href : null
  } catch {
    return null
  }
}

function OrganizerPublicPage() {
  const { id } = useParams()
  const { data: pagina, isLoading } = usePublicPage(id)
  usePageTitle(pagina?.name)

  if (isLoading) return <LoadingTournament />
  if (!pagina) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-noche-950 px-4 text-center">
        <h1 className="titular text-6xl">No encontramos a ese organizador</h1>
        <Link to="/torneos" className="btn btn-aji escalon mt-8">Ver torneos</Link>
      </main>
    )
  }

  const redes = pagina.socialLinks.flatMap(({ platform, url }) => {
    const href = direccionSegura(url)
    return href ? [{ nombre: platform.charAt(0).toUpperCase() + platform.slice(1), href }] : []
  })
  const total = pagina.tournaments.length

  return (
    <main className="min-h-screen overflow-x-clip bg-noche-950 pb-24">
      <header className="relative flex min-h-[58vh] flex-col justify-end overflow-hidden">
        <img src={pagina.banner || ESCENA_GENERAL} alt="" className="absolute inset-0 h-full w-full object-cover object-[70%_35%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-noche-950 via-noche-950/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-noche-950/80 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-noche-950/80 to-transparent" />
        <Brasas cantidad={28} className="absolute inset-0 h-full w-full" />
        <div className="relative mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-4 pb-12 pt-32 sm:flex-row sm:items-end sm:gap-10 sm:px-6">
          <EscudoEquipo nombre={pagina.name} imagen={pagina.image} className="h-32 w-32 shrink-0 bg-noche-800 text-6xl sm:h-44 sm:w-44" />
          <div className="min-w-0">
            <p className="text-xl text-noche-100">Organiza torneos en Dime Legends</p>
            <Titular as="h1" lineas={[pagina.name]} className="text-[clamp(3.5rem,10vw,8rem)]" />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1320px] gap-12 px-4 pt-12 sm:px-6 lg:grid-cols-[1fr_1.7fr]">
        <section>
          <h2 className="titular text-4xl">Quiénes son</h2>
          <p className="mt-4 whitespace-pre-line break-words text-lg text-noche-100">
            {pagina.description?.trim() || "Todavía no escribió su descripción."}
          </p>
          {redes.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {redes.map(({ nombre, href }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer" className="foco escalon escalon-sm inline-flex min-h-11 items-center gap-2 bg-noche-800 px-4 font-semibold transition-colors duration-150 hover:bg-maiz-500 hover:text-noche-950">
                    {nombre} <ExternalLink className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <Aparece className="mt-10">
            <Contador valor={total} className="block font-marcador text-8xl leading-[0.8] text-maiz-500" />
            <p className="mt-2 text-lg text-noche-200">{total === 1 ? "torneo publicado" : "torneos publicados"}</p>
          </Aparece>
        </section>

        <section>
          <h2 className="titular text-4xl">Sus torneos</h2>
          {total ? (
            <ul className="mt-5 space-y-3">
              {pagina.tournaments.map((torneo) => <li key={torneo._id}><FilaTorneo torneo={torneo} /></li>)}
            </ul>
          ) : (
            <p className="mt-5 text-lg text-noche-200">Todavía no publicó ninguno.</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default OrganizerPublicPage
