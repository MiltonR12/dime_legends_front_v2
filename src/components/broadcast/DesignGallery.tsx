import { memo, type ReactNode } from "react"
import { useHeroes } from "@/broadcast/feed"
import { BASE_INFO, baseLook } from "@/broadcast/looks"
import { SAMPLE_BATTLES, SAMPLE_DESK } from "@/broadcast/muestra"
import { BASES, SCREEN_LABEL, SCREENS, type Look, type ScreenId } from "@/broadcast/types"
import type { TDesign } from "@/app/api/design/designApi"
import { Badge } from "@/components/ui/badge"
import FilterTabs from "@/components/admin/FilterTabs"
import { cn } from "@/lib/utils"
import { Escenario, Pantalla } from "@/page/obs/Pantalla"

/** Diseño que se puede elegir: un estilo de la casa o uno guardado. */
export type Choice = { key: string; name: string; note: string; look: Look; design?: TDesign }

export const BASE_CHOICES: Choice[] = BASES.map((base) => ({
  key: base,
  name: BASE_INFO[base].name,
  note: BASE_INFO[base].description,
  look: baseLook(base),
}))

export const choiceOf = (design: TDesign): Choice => ({
  key: design._id,
  name: design.name,
  note: design.mine ? "Tuyo" : `De ${design.author}`,
  look: design.look,
  design,
})

/** Pantalla con datos inventados, para ver cómo queda un diseño. */
export const SamplePreview = memo(function SamplePreview({ look, screen, className }: { look: Look; screen: ScreenId; className?: string }) {
  const heroes = useHeroes()
  return (
    <div aria-hidden className={cn("pointer-events-none aspect-video overflow-hidden bg-admin-input", className)}>
      <Escenario className="h-full w-full">
        <Pantalla still screen={screen} design={look} state={SAMPLE_DESK} heroes={heroes.map} battles={SAMPLE_BATTLES} />
      </Escenario>
    </div>
  )
})

const SCREEN_OPTIONS = SCREENS.map((screen) => ({ value: screen, label: SCREEN_LABEL[screen] }))

export function ScreenTabs({ value, onChange }: { value: ScreenId; onChange: (screen: ScreenId) => void }) {
  return <FilterTabs label="Pantalla de ejemplo" value={value} options={SCREEN_OPTIONS} onChange={onChange} />
}

type Props = {
  choices: Choice[]
  screen: ScreenId
  selected?: string | null
  onSelect?: (choice: Choice) => void
  actions?: (choice: Choice) => ReactNode
}

export function DesignGrid({ choices, screen, selected, onSelect, actions }: Props) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {choices.map((choice) => {
        const chosen = selected === choice.key
        const body = (
          <>
            <SamplePreview look={choice.look} screen={screen} />
            <span className="block p-3">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-admin-text">{choice.name}</span>
                {chosen && <Badge>Elegido</Badge>}
              </span>
              <span className="mt-0.5 block truncate text-[13px] leading-5 text-admin-muted">{choice.note}</span>
            </span>
          </>
        )
        return (
          <li
            key={choice.key}
            className={cn("overflow-hidden rounded-lg border bg-admin-surface [contain-intrinsic-size:auto_280px] [content-visibility:auto]", chosen ? "border-admin-accent" : "border-admin-border")}
          >
            {onSelect ? (
              <button
                type="button"
                aria-pressed={chosen}
                onClick={() => onSelect(choice)}
                className="block w-full text-left transition-colors duration-150 hover:bg-admin-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"
              >
                {body}
              </button>
            ) : (
              body
            )}
            {actions && <div className="flex flex-wrap items-center gap-2 border-t border-admin-border p-3">{actions(choice)}</div>}
          </li>
        )
      })}
    </ul>
  )
}
