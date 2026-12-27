import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Palette, Plus } from "lucide-react"
import { lookOf, sameLook } from "@/broadcast/looks"
import { SCREENS, type DeskEvent, type DeskState } from "@/broadcast/types"
import DesignDialog, { NEW_DESIGN, type DesignView } from "@/components/broadcast/DesignDialog"
import { BASE_CHOICES, choiceOf, DesignGrid, type Choice } from "@/components/broadcast/DesignGallery"
import MediaField from "@/components/broadcast/MediaField"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/auth"
import { useDesigns } from "@/hooks/broadcast"
import { isOrganizer } from "@/lib/roles"

type Props = { desk: DeskState; send: (event: DeskEvent) => Promise<boolean> }

/** Diseño que usa el torneo. Si no es igual en las nueve pantallas, viene de antes de los paquetes. */
const currentOf = ({ designs }: DeskState, choices: Choice[]): { name: string; note: string; key: string | null; choice?: Choice } => {
  const all = SCREENS.flatMap((screen) => designs[screen] ?? [])
  if (all.some((design) => design.base === "clasico")) {
    return { key: null, name: "Diseño anterior", note: "Elige uno de la galería para que las nueve pantallas combinen." }
  }
  const look = lookOf(all[0])
  if (!all.every((design) => sameLook(lookOf(design), look))) {
    return { key: null, name: "Mezcla de diseños", note: "Al elegir uno de la galería se usa en las nueve pantallas." }
  }
  const { from } = all[0]
  // Si el diseño cambió después de elegirlo, el torneo conserva su copia y se puede volver a elegir.
  const known = choices.find((item) => (from ? item.key === from.id : !item.design) && sameLook(item.look, look))
  if (known) return { key: known.key, name: known.name, note: known.note, choice: known }
  const name = from?.name ?? "Personalizado"
  const note = "Solo de este torneo"
  return { key: null, name, note, choice: { key: "torneo", name, note, look } }
}

/** Elegir un paquete de diseño para toda la transmisión. */
function DesignTab({ desk, send }: Props) {
  const { user } = useAuth()
  const { data: designs } = useDesigns()
  const [view, setView] = useState<DesignView | null>(null)
  const canSave = isOrganizer(user)

  const mine = useMemo(() => (designs ?? []).filter((design) => design.mine).map(choiceOf), [designs])
  const gallery = useMemo(() => [...BASE_CHOICES, ...(designs ?? []).filter((design) => !design.mine).map(choiceOf)], [designs])
  const current = currentOf(desk, [...mine, ...gallery])

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-admin-border bg-admin-surface p-4">
        <div className="min-w-0">
          <h2 className="text-[13px] leading-5 text-admin-muted">Diseño de esta transmisión</h2>
          <p className="truncate text-base font-semibold text-admin-text">{current.name}</p>
          <p className="text-[13px] leading-5 text-admin-muted">{current.note}</p>
        </div>
        {current.choice && (
          <Button type="button" variant="outline" onClick={() => setView({ choice: current.choice ?? null, edit: true })}>
            <Palette /> Personalizar
          </Button>
        )}
      </section>

      {mine.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-admin-text">Tus diseños</h2>
          <DesignGrid choices={mine} used={current.key} onOpen={(choice) => setView({ choice })} />
        </section>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-admin-text">Galería</h2>
            <p className="text-[13px] leading-5 text-admin-muted">Cada diseño trae las nueve pantallas. Ábrelo para verlas.</p>
          </div>
          <Button type="button" onClick={() => setView(NEW_DESIGN)}><Plus /> Crear diseño</Button>
        </div>
        <DesignGrid choices={gallery} used={current.key} onOpen={(choice) => setView({ choice })} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Logo del torneo</h2>
        <MediaField
          url={desk.tournament.brandUrl}
          label="logo"
          hint="Sale junto al nombre del torneo, con cualquier diseño. Mejor PNG o WEBP sin fondo."
          onChange={(url) => send({ type: "brand", url })}
        />
      </section>

      {canSave && (
        <p className="text-[13px] leading-5 text-admin-muted">
          Para compartir un diseño con otros organizadores, envíalo desde <Link to="/admin/disenos" className="text-admin-accent-text underline underline-offset-4">Diseños</Link>.
        </p>
      )}
      <DesignDialog
        view={view}
        onClose={() => setView(null)}
        canSave={canSave}
        live={desk.activeOverlay !== "nada"}
        used={view?.choice != null && view.choice.key === current.key}
        onUse={(look, designId) => send({ type: "design", screens: [...SCREENS], ...(designId ? { designId } : { look }) })}
      />
    </div>
  )
}

export default DesignTab
