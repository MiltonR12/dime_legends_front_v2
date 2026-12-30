import { useMemo, useState } from "react"
import type { HeroCard } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EMPTY } from "@/ia/reader"
import { plain } from "@/lib/plain"
import { cn } from "@/lib/utils"

export type Heroes = { list: HeroCard[]; map: Map<string, HeroCard> }

export function HeroChoice({ hero, onPick }: { hero: HeroCard; onPick: (slug: string) => void }) {
  return (
    <button type="button" onClick={() => onPick(hero.slug)} className="block min-w-0 rounded-md text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent">
      <img src={hero.iconUrl} alt="" width={128} height={128} loading="lazy" className="aspect-square w-full rounded-md bg-admin-input object-cover hover:opacity-80" />
      <span className="mt-1 block truncate text-[12px] leading-4 text-admin-text">{hero.name}</span>
    </button>
  )
}

type Props = {
  heroes: Heroes
  /** Salen primero. */
  first?: string[]
  autoFocus?: boolean
  emptyLabel?: string
  gridClass?: string
  onPick: (slug: string) => void
}

/** Buscar a un personaje, o decir que el lugar está vacío. */
function HeroSearch({ heroes, first, autoFocus, emptyLabel = "Vacío", gridClass = "grid-cols-4", onPick }: Props) {
  const [query, setQuery] = useState("")
  const visible = useMemo(() => {
    const text = plain(query)
    if (text) return heroes.list.filter((hero) => plain(hero.name).includes(text))
    const near = (first ?? []).flatMap((slug) => heroes.map.get(slug) ?? [])
    return [...near, ...heroes.list.filter((hero) => !near.includes(hero))]
  }, [first, heroes, query])

  return (
    <>
      <div className="flex gap-2">
        <Input
          autoFocus={autoFocus}
          value={query}
          placeholder="Buscar personaje"
          aria-label="Buscar personaje"
          autoComplete="off"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || !query.trim() || !visible[0]) return
            event.preventDefault()
            onPick(visible[0].slug)
          }}
        />
        <Button type="button" variant="outline" className="h-11 md:h-10" onClick={() => onPick(EMPTY)}>{emptyLabel}</Button>
      </div>
      <div className={cn("-mx-1 grid min-h-0 gap-2 overflow-y-auto p-1", gridClass)}>
        {visible.map((hero) => <HeroChoice key={hero.slug} hero={hero} onPick={onPick} />)}
      </div>
      {visible.length === 0 && <p className="text-sm text-admin-muted">Ningún personaje coincide.</p>}
    </>
  )
}

export default HeroSearch
