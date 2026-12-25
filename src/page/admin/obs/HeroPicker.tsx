import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FilterTabs from "@/components/admin/FilterTabs";
import { LANE_LABEL, LANES, type HeroCard, type Lane } from "@/broadcast/types";

const LANE_OPTIONS: { value: Lane | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  ...LANES.map((lane) => ({ value: lane, label: LANE_LABEL[lane] })),
];

function HeroPicker({
  open,
  title,
  heroes,
  current,
  taken,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  title: string;
  heroes: HeroCard[];
  current: string | null;
  taken: ReadonlySet<string>;
  onOpenChange: (open: boolean) => void;
  onPick: (slug: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [lane, setLane] = useState<Lane | "all">("all");
  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return heroes.filter(
      (hero) =>
        (lane === "all" || hero.lanes.includes(lane)) &&
        hero.name.toLowerCase().includes(text),
    );
  }, [heroes, lane, query]);

  // Cada vez que se abre empieza sin filtros.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setLane("all");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="flex shrink-0 gap-2 px-5 pt-4">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar personaje"
          aria-label="Buscar personaje"
          autoFocus
        />
        {current && (
          <Button type="button" variant="outline" onClick={() => onPick(null)}>
            Quitar personaje
          </Button>
        )}
        </div>
        <div className="shrink-0 px-5 pt-3">
          <FilterTabs label="Línea" value={lane} options={LANE_OPTIONS} onChange={setLane} />
        </div>
        <DialogBody className="pt-3">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {visible.map((hero) => {
              const blocked = taken.has(hero.slug) && hero.slug !== current;
              return (
              <button
                key={hero.slug}
                type="button"
                title={blocked ? `${hero.name} ya está en el draft` : hero.name}
                disabled={blocked}
                onClick={() => onPick(hero.slug)}
                className={`overflow-hidden rounded-md border text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent ${
                  blocked ? "cursor-not-allowed" : "hover:border-admin-muted"
                } ${
                  hero.slug === current
                    ? "border-admin-accent"
                    : "border-admin-border"
                }`}
              >
                <span className="relative block aspect-square bg-admin-input">
                  <img
                    src={hero.iconUrl}
                    alt=""
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover ${
                      blocked ? "grayscale" : ""
                    }`}
                  />
                  {blocked ? (
                    <span className="absolute inset-0 bg-admin-bg/60" />
                  ) : null}
                </span>
                <span className="block truncate px-1 py-1 text-[11px] text-admin-muted">
                  {hero.name}
                </span>
              </button>
              );
            })}
          </div>
        {visible.length === 0 && (
          <p className="text-sm text-admin-muted">
            Ningún personaje coincide.
          </p>
        )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

export default HeroPicker;
