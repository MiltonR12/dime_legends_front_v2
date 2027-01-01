import { Link } from "react-router-dom"
import { Bell } from "lucide-react"
import { useMarkNoticesSeen, useNotices } from "@/hooks/agent"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

/** Avisos de buscar equipo: invitaciones, postulaciones y respuestas. Al abrirla quedan vistos. */
function CampanaAvisos() {
  const { data: avisos = [] } = useNotices(true)
  const { mutate: marcarVistos } = useMarkNoticesSeen()
  const nuevos = avisos.length

  return (
    <DropdownMenu
      onOpenChange={(abierto) => {
        // Se marcan al cerrar, para que se alcancen a leer.
        if (!abierto && nuevos) marcarVistos()
      }}
    >
      <DropdownMenuTrigger
        aria-label={nuevos ? `${nuevos} avisos nuevos` : "Avisos"}
        className="foco escalon escalon-sm relative flex min-h-11 min-w-11 items-center justify-center bg-noche-800 px-3 hover:bg-noche-700"
      >
        <Bell className="h-5 w-5 text-sal" />
        {nuevos > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center bg-aji-600 px-1 text-xs font-bold tabular-nums text-white">
            {nuevos > 9 ? "9+" : nuevos}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 rounded-none border-2 border-noche-700 bg-noche-900 p-2 text-sal">
        {nuevos === 0 ? (
          <p className="px-2 py-3 text-sm text-noche-200">No tienes avisos nuevos.</p>
        ) : (
          avisos.map((aviso) => (
            <DropdownMenuItem key={aviso._id} asChild className="cursor-pointer rounded-none py-2.5 focus:bg-noche-700 focus:text-sal">
              <Link to={aviso.tournament ? `/torneo/${aviso.tournament._id}/sin-equipo${aviso.side === "captain" ? "?lado=equipo" : ""}` : "/torneos"} className="flex flex-col items-start gap-0.5">
                <span className="font-semibold">{aviso.text}</span>
                {aviso.tournament && <span className="text-sm text-noche-300">{aviso.tournament.name}</span>}
              </Link>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default CampanaAvisos
