import { useState } from "react"
import { useParams } from "react-router-dom"
import { FaWhatsapp } from "react-icons/fa"
import { Copy, UserSearch } from "lucide-react"
import type { OrganizerAgent } from "@/app/api/agent/agent.types"
import EmptyState from "@/components/admin/EmptyState"
import Metrics from "@/components/admin/Metrics"
import PageHeader from "@/components/admin/PageHeader"
import { Button } from "@/components/ui/button"
import IconoRol from "@/components/torneo/IconoRol"
import { useAssignAgent, useCreateMixedTeam, useOrganizerAgents } from "@/hooks/agent"
import { useTournament } from "@/hooks/tournament"
import { enlaceWhatsapp, ROLES, rolesQueFaltan, textoRango, textoRol } from "@/lib/agentes"
import { CustomToast } from "@/lib/handleToast"
import { usesPlayerIds } from "@/lib/mlbbId"
import { cn } from "@/lib/utils"

const CAMPO =
  "h-9 min-w-0 rounded-md border border-admin-border-strong bg-admin-input px-3 text-sm text-admin-text outline-none focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/40"

const copiar = (texto: string, aviso: string) =>
  navigator.clipboard
    .writeText(texto)
    .then(() => CustomToast.info(aviso))
    .catch(() => CustomToast.error("No se pudo copiar"))

/** Jugadores sin equipo del torneo, por rol, para armar equipos mixtos o completar los que faltan. */
function AdminAgentsPage() {
  const { id = "" } = useParams()
  const { data: torneo } = useTournament(id)
  const esMlbb = usesPlayerIds(torneo?.game)
  const { data, isLoading, isError } = useOrganizerAgents(esMlbb ? id : undefined)
  const [elegidos, setElegidos] = useState<string[]>([])
  const [nombre, setNombre] = useState("")
  const { mutate: armar, isPending: armando } = useCreateMixedTeam()

  if (torneo && !esMlbb) {
    return (
      <div className="mx-auto max-w-6xl">
        <EmptyState icon={UserSearch} title="Solo en torneos de Mobile Legends" text="Buscar equipo no está en los torneos de otros juegos." />
      </div>
    )
  }

  const sueltos = (data?.agents ?? []).filter((agente) => agente.status === "looking")
  const ubicados = (data?.agents ?? []).filter((agente) => agente.status === "placed")
  const max = data?.maxPlayers ?? null
  const alternar = (agente: string) =>
    setElegidos((lista) => (lista.includes(agente) ? lista.filter((item) => item !== agente) : [...lista, agente]))
  const elegidosInfo = elegidos.map((agente) => sueltos.find((item) => item._id === agente)).filter(Boolean) as OrganizerAgent[]
  const rolesElegidos = new Set(elegidosInfo.map((agente) => agente.role))

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Jugadores sin equipo"
        description="Aquí ves a quienes buscan equipo, agrupados por rol. Marca jugadores de roles distintos y arma un equipo mixto, o suma a uno a un equipo que ya está inscrito."
      />

      <Metrics
        loading={isLoading}
        error={isError}
        items={[
          { label: "Buscan equipo", value: sueltos.length, attention: true },
          { label: "Ya con equipo", value: ubicados.length },
          { label: "Equipos que buscan", value: data?.posts.length ?? 0 },
        ]}
      />

      {elegidos.length > 0 && (
        <div className="sticky top-2 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-admin-accent bg-admin-surface p-3 shadow-lg">
          <p className="text-sm text-admin-text">
            <span className="font-semibold">{elegidos.length} elegidos</span>
            {" · "}
            {elegidosInfo.map((agente) => textoRol(agente.role)).join(", ")}
            {rolesElegidos.size < elegidosInfo.length && <span className="text-admin-warning"> · hay roles repetidos</span>}
          </p>
          <input value={nombre} onChange={(event) => setNombre(event.target.value)} placeholder="Nombre del equipo" className={cn(CAMPO, "flex-1")} aria-label="Nombre del equipo mixto" />
          <Button
            type="button"
            disabled={armando || !nombre.trim() || (!!max && elegidos.length > max)}
            onClick={() =>
              armar(
                { tournament: id, name: nombre.trim(), agents: elegidos },
                {
                  onSuccess: () => {
                    setElegidos([])
                    setNombre("")
                  },
                },
              )
            }
          >
            {armando ? "Armando" : "Armar e inscribir"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setElegidos([])}>Limpiar</Button>
          <p className="basis-full text-[13px] text-admin-muted">El primero que marcaste queda de capitán y su celular es el del equipo.</p>
        </div>
      )}

      {!isLoading && sueltos.length === 0 ? (
        <div className="rounded-lg border border-admin-border bg-admin-surface">
          <EmptyState icon={UserSearch} title="Nadie busca equipo por ahora" text="Aparecen aquí cuando un jugador llena su ficha de Busco equipo en la página del torneo." />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {ROLES.map((rol) => {
            const delRol = sueltos.filter((agente) => agente.role === rol.valor)
            return (
              <section key={rol.valor} className="rounded-lg border border-admin-border bg-admin-surface">
                <h2 className="flex items-center justify-between border-b border-admin-border px-3 py-2 text-sm font-semibold text-admin-text">
                  <span className="flex items-center gap-2"><IconoRol rol={rol.valor} conFondo className="h-7 w-7" /> {rol.texto}</span>
                  <span className="tabular-nums text-admin-muted">{delRol.length}</span>
                </h2>
                <ul className="divide-y divide-admin-border">
                  {delRol.length === 0 && <li className="px-3 py-3 text-[13px] text-admin-muted">Nadie</li>}
                  {delRol.map((agente) => (
                    <Suelto
                      key={agente._id}
                      agente={agente}
                      elegido={elegidos.includes(agente._id)}
                      orden={elegidos.indexOf(agente._id)}
                      onElegir={() => alternar(agente._id)}
                      torneo={id}
                      nombreTorneo={torneo?.name ?? ""}
                      equipos={data?.teams ?? []}
                    />
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      )}

      {(data?.posts.length ?? 0) > 0 && (
        <section className="rounded-lg border border-admin-border bg-admin-surface">
          <h2 className="border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">Equipos que buscan jugadores</h2>
          <ul className="divide-y divide-admin-border">
            {data!.posts.map((post) => (
              <li key={post._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-admin-text">{post.team.name}</p>
                  <p className="text-[13px] text-admin-muted">
                    Capitán: {post.team.captain} · {post.team.players} jugadores · Le falta: {rolesQueFaltan(post.roles)}
                  </p>
                </div>
                {post.team.phone && (
                  <Button asChild variant="outline" size="sm">
                    <a href={enlaceWhatsapp(post.team.phone, `Hola, soy del equipo de ${torneo?.name ?? "Dime Legends"}. Vi que a ${post.team.name} le falta gente.`)} target="_blank" rel="noreferrer">
                      <FaWhatsapp /> Capitán
                    </a>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {ubicados.length > 0 && (
        <section className="rounded-lg border border-admin-border bg-admin-surface">
          <h2 className="border-b border-admin-border px-4 py-3 text-sm font-semibold text-admin-text">Ya encontraron equipo</h2>
          <ul className="divide-y divide-admin-border">
            {ubicados.map((agente) => (
              <li key={agente._id} className="flex flex-wrap justify-between gap-2 px-4 py-2 text-sm">
                <span className="text-admin-text">{agente.name} · {textoRol(agente.role)}</span>
                <span className="text-admin-muted">{agente.team?.name ?? ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

type SueltoProps = {
  agente: OrganizerAgent
  elegido: boolean
  orden: number
  onElegir: () => void
  torneo: string
  nombreTorneo: string
  equipos: { _id: string; name: string; players: number }[]
}

function Suelto({ agente, elegido, orden, onElegir, torneo, nombreTorneo, equipos }: SueltoProps) {
  const [destino, setDestino] = useState("")
  const { mutate: sumar, isPending } = useAssignAgent()

  return (
    <li className={cn("space-y-2 px-3 py-3", elegido && "bg-admin-row")}>
      <label className="flex cursor-pointer items-start gap-2">
        <input type="checkbox" checked={elegido} onChange={onElegir} className="mt-1 h-4 w-4 accent-[var(--admin-accent,#f59e0b)]" />
        <span className="min-w-0">
          <span className="block text-sm font-medium text-admin-text">
            {agente.name}
            {orden === 0 && <span className="ml-1 text-[12px] text-admin-warning">capitán</span>}
          </span>
          <span className="block text-[13px] text-admin-muted">
            {textoRango(agente.rank)}
            {agente.secondaryRole && ` · también ${textoRol(agente.secondaryRole)}`}
          </span>
          {agente.note && <span className="block text-[13px] text-admin-muted">{agente.note}</span>}
        </span>
      </label>
      <div className="flex flex-wrap gap-1.5">
        <Button type="button" variant="outline" size="sm" onClick={() => copiar(agente.playerId, "ID copiado")}>
          <Copy /> {agente.playerId}
        </Button>
        {agente.phone && (
          <Button asChild variant="outline" size="sm">
            <a href={enlaceWhatsapp(agente.phone, `Hola ${agente.name}, te escribo por ${nombreTorneo} en Dime Legends. Vi que buscas equipo.`)} target="_blank" rel="noreferrer">
              <FaWhatsapp /> WhatsApp
            </a>
          </Button>
        )}
      </div>
      {equipos.length > 0 && (
        <div className="flex gap-1.5">
          <select value={destino} onChange={(event) => setDestino(event.target.value)} className={cn(CAMPO, "flex-1")} aria-label={`Sumar a ${agente.name} a un equipo`}>
            <option value="">Sumar a un equipo…</option>
            {equipos.map((equipo) => (
              <option key={equipo._id} value={equipo._id}>{equipo.name} ({equipo.players})</option>
            ))}
          </select>
          <Button
            type="button"
            size="sm"
            disabled={!destino || isPending}
            onClick={() => sumar({ tournament: torneo, agent: agente._id, team: destino }, { onSuccess: () => setDestino("") })}
          >
            Sumar
          </Button>
        </div>
      )}
    </li>
  )
}

export default AdminAgentsPage
