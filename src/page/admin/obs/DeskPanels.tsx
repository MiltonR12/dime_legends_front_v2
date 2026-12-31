import { useEffect, useState } from "react";
import { ChevronsUpDown, Plus, X } from "lucide-react";
import type { Team } from "@/app/api/team/team.types";
import { Link, useParams } from "react-router-dom";
import { useTournamentRole } from "@/hooks/staff";
import { canDo } from "@/lib/tournamentRoles";
import { tournamentPath } from "@/layout/admin/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { DeskCaster, DeskEvent, DeskState } from "@/broadcast/types";

function Mark({ src, label }: { src?: string | null; label: string }) {
  if (src) {
    return (
      <img src={src} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
    );
  }
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-admin-row text-xs text-admin-muted">
      {label.slice(0, 1).toUpperCase() || "?"}
    </span>
  );
}

export function TeamPicker({
  teams,
  teamId,
  onPick,
}: {
  teams: Team[];
  teamId: string | null;
  onPick: (teamId: string) => void;
}) {
  const current = teams.find((team) => team._id === teamId);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="min-w-0 max-w-56 justify-start"
          aria-label={current ? `Equipo inscrito: ${current.name}` : "Elegir equipo inscrito"}
        >
          <span className="truncate">{current?.name ?? "Elegir equipo"}</span>
          <ChevronsUpDown className="ml-auto text-admin-muted" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-72 w-72 overflow-y-auto">
        {teams.length === 0 && (
          <p className="px-2 py-2 text-sm text-admin-muted">No hay equipos aceptados.</p>
        )}
        {teams.map((team) => (
          <DropdownMenuItem key={team._id} onSelect={() => onPick(team._id)}>
            <Mark src={team.image} label={team.name} />
            <span className="truncate">{team.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TextBox({
  value,
  label,
  max,
  placeholder,
  onCommit,
}: {
  value: string;
  label: string;
  max: number;
  placeholder?: string;
  onCommit: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <Input
      aria-label={label}
      value={text}
      maxLength={max}
      placeholder={placeholder}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => {
        if (text !== value) onCommit(text.slice(0, max));
      }}
    />
  );
}

export function DeskCredits({
  desk,
  send,
}: {
  desk: DeskState;
  send: (event: DeskEvent) => void;
}) {
  const sponsors = desk.sponsors ?? [];
  const casters = desk.casters ?? [];

  const { id = "" } = useParams();
  const { role } = useTournamentRole(id);

  function putCasters(next: DeskCaster[]) {
    send({ type: "casters", casters: next });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Patrocinadores</h2>
        <p className="text-[13px] leading-5 text-admin-muted">
          {sponsors.length
            ? "El marcador muestra una marca durante 10 segundos al inicio de cada minuto."
            : "Los patrocinadores se agregan en Información del torneo."}
        </p>
        {sponsors.map((sponsor) => (
          <div key={sponsor.id} className="flex items-center gap-3">
            {sponsor.logoUrl && <img src={sponsor.logoUrl} alt="" className="h-10 w-16 shrink-0 object-contain" />}
            <div className="min-w-0 break-words text-sm">
              <p>{sponsor.name}</p>
              {sponsor.message && <p className="text-admin-muted">{sponsor.message}</p>}
            </div>
          </div>
        ))}
        {role && canDo(role, "manage") && (
          <Button asChild size="sm" variant="outline">
            <Link to={tournamentPath(id) + "#patrocinadores"}>Gestionar patrocinadores</Link>
          </Button>
        )}
      </section>
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Casters</h2>
          <Button
            type="button"
            variant="outline"
            disabled={casters.length >= 6}
            onClick={() =>
              putCasters([
                ...casters,
                { id: crypto.randomUUID(), name: "", role: "Caster" },
              ])
            }
          >
            <Plus /> Agregar
          </Button>
        </div>
        {casters.length === 0 && (
          <p className="text-[13px] leading-5 text-admin-muted">
            Salen en la presentación, bajo los equipos.
          </p>
        )}
        {casters.map((caster) => (
          <div key={caster.id} className="flex items-center gap-2">
            <TextBox
              value={caster.name}
              label="Nombre del caster"
              max={40}
              onCommit={(name) =>
                putCasters(mapCaster(casters, caster.id, { name }))
              }
            />
            <TextBox
              value={caster.role}
              label="Rol del caster"
              max={40}
              onCommit={(role) =>
                putCasters(mapCaster(casters, caster.id, { role }))
              }
            />
            <button
              type="button"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-admin-muted transition-colors duration-150 hover:bg-admin-row hover:text-admin-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
              aria-label="Quitar caster"
              onClick={() =>
                putCasters(casters.filter((item) => item.id !== caster.id))
              }
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

function mapCaster(
  casters: DeskCaster[],
  id: string,
  patch: Partial<DeskCaster>,
) {
  return casters.map((item) => (item.id === id ? { ...item, ...patch } : item));
}
