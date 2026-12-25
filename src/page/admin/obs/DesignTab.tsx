import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { lookOf, sameLook } from "@/broadcast/looks"
import { SCREEN_LABEL, SCREENS, type DeskEvent, type DeskState, type Look, type ScreenId } from "@/broadcast/types"
import DesignDialog, { type DesignDraft } from "@/components/broadcast/DesignDialog"
import { BASE_CHOICES, choiceOf, DesignGrid, type Choice } from "@/components/broadcast/DesignGallery"
import LookEditor from "@/components/broadcast/LookEditor"
import MediaField from "@/components/broadcast/MediaField"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/auth"
import { useDesigns } from "@/hooks/broadcast"
import { isOrganizer } from "@/lib/roles"
import { cn } from "@/lib/utils"

type Props = {
  desk: DeskState
  screen: ScreenId
  onScreen: (screen: ScreenId) => void
  trial: Look | null
  onTrial: (look: Look | null) => void
  send: (event: DeskEvent) => Promise<boolean>
}

/** Elegir el diseño de una o varias pantallas. Hasta guardar, solo se ve en la vista previa. */
function DesignTab({ desk, screen, onScreen, trial, onTrial, send }: Props) {
  const { user } = useAuth()
  const { data: designs } = useDesigns()
  const [targets, setTargets] = useState<ScreenId[]>([screen])
  const [choice, setChoice] = useState<Choice | null>(null)
  const [draft, setDraft] = useState<DesignDraft | null>(null)
  const [busy, setBusy] = useState(false)
  const choices = useMemo(() => [...BASE_CHOICES, ...(designs ?? []).map(choiceOf)], [designs])

  const saved = desk.designs[screen]
  const look = trial ?? lookOf(saved)
  const current = choices.find((item) => (item.design ? item.key === saved.from?.id : saved.base === item.key && !saved.from))

  const toggle = (item: ScreenId) => {
    const next = targets.includes(item) ? targets.filter((other) => other !== item) : [...targets, item]
    setTargets(next)
    // La vista previa sigue a lo que se está por cambiar.
    if (next.length && !next.includes(screen)) onScreen(next[0])
    else if (next.includes(item)) onScreen(item)
  }

  const apply = async () => {
    // Si no se tocó nada, se manda el diseño de la galería para contar que se usó.
    const same = choice?.design && sameLook(choice.look, look)
    setBusy(true)
    const done = await send({ type: "design", screens: targets, ...(same ? { designId: choice.design?._id } : { look }) })
    setBusy(false)
    if (done) onTrial(null)
  }

  const incomplete = look.backdrop === "custom" && !look.backgroundUrl

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-admin-text">Pantallas a cambiar</h2>
          <Button type="button" size="sm" variant="ghost" onClick={() => setTargets(targets.length === SCREENS.length ? [screen] : [...SCREENS])}>
            {targets.length === SCREENS.length ? "Solo la de la vista previa" : "Todas"}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {SCREENS.map((item) => {
            const on = targets.includes(item)
            return (
              <button
                key={item}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(item)}
                className={cn(
                  "min-h-11 rounded-md border px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent md:min-h-9",
                  on ? "border-admin-accent bg-admin-accent/10 text-admin-text" : "border-admin-border text-admin-muted hover:bg-admin-row",
                )}
              >
                {SCREEN_LABEL[item]}
              </button>
            )
          })}
        </div>
      </section>

      {/* A la vista mientras se recorre la galería */}
      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-2 border-y border-admin-border bg-admin-bg px-1 py-3">
        <Button type="button" disabled={!trial || !targets.length || incomplete || busy} onClick={apply}>
          {targets.length === 1 ? `Usar en ${SCREEN_LABEL[targets[0]].toLowerCase()}` : `Usar en ${targets.length} pantallas`}
        </Button>
        {trial && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onTrial(null)
              setChoice(null)
            }}
          >
            Descartar
          </Button>
        )}
        {isOrganizer(user) && !incomplete && (
          <Button type="button" variant="outline" onClick={() => setDraft({ name: "", look })}>Guardar en mis diseños</Button>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Galería</h2>
        <DesignGrid
          choices={choices}
          screen={screen}
          selected={trial ? choice?.key : current?.key}
          onSelect={(next) => {
            setChoice(next)
            onTrial(next.look)
          }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Colores y fondo</h2>
        <LookEditor look={look} onChange={onTrial} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Logo del torneo</h2>
        <MediaField
          url={desk.tournament.brandUrl}
          label="logo"
          hint="Sale junto al nombre del torneo. Mejor PNG o WEBP sin fondo."
          onChange={(url) => send({ type: "brand", url })}
        />
      </section>

      {isOrganizer(user) && (
        <p className="text-[13px] leading-5 text-admin-muted">
          Tus diseños y los de la galería se administran en <Link to="/admin/disenos" className="text-admin-accent-text underline underline-offset-4">Diseños</Link>.
        </p>
      )}
      <DesignDialog draft={draft} onClose={() => setDraft(null)} />
    </div>
  )
}

export default DesignTab
