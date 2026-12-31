import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown, Plus, X } from "lucide-react";
import type { Team } from "@/app/api/team/team.types";
import { uploadFile } from "@/app/api/upload/uploadApi";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { DeskCaster, DeskEvent, DeskSponsor, DeskState } from "@/broadcast/types";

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

  function putSponsors(next: DeskSponsor[]) {
    send({ type: "sponsors", sponsors: next });
  }

  function putCasters(next: DeskCaster[]) {
    send({ type: "casters", casters: next });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Patrocinadores</h2>
          <Button
            type="button"
            variant="outline"
            disabled={sponsors.length >= 12}
            onClick={() =>
              putSponsors([
                ...sponsors,
                { id: crypto.randomUUID(), name: "", logoUrl: "" },
              ])
            }
          >
            <Plus /> Agregar
          </Button>
        </div>
        {sponsors.length === 0 && (
          <p className="text-[13px] leading-5 text-admin-muted">
            Salen en espera, presentación, marcador y resultado.
          </p>
        )}
        {sponsors.map((sponsor) => (
          <div key={sponsor.id} className="space-y-2">
            <div className="flex items-center gap-2">
              <Mark src={sponsor.logoUrl} label={sponsor.name || "P"} />
              <TextBox
                value={sponsor.name}
                label="Nombre del patrocinador"
                max={40}
                onCommit={(name) =>
                  putSponsors(
                    sponsors.map((item) =>
                      item.id === sponsor.id ? { ...item, name } : item,
                    ),
                  )
                }
              />
              <LogoButton
                label="Logo"
                onUploaded={(logoUrl) =>
                  putSponsors(
                    sponsors.map((item) =>
                      item.id === sponsor.id ? { ...item, logoUrl } : item,
                    ),
                  )
                }
              />
              <button
                type="button"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-admin-muted transition-colors duration-150 hover:bg-admin-row hover:text-admin-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
                aria-label="Quitar patrocinador"
                onClick={() =>
                  putSponsors(sponsors.filter((item) => item.id !== sponsor.id))
                }
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="block space-y-1 text-[13px] text-admin-muted">
              <span>Mensaje del banner del marcador</span>
              <TextBox
                value={sponsor.message ?? ""}
                label="Mensaje del banner del marcador"
                placeholder="Ej. Conoce nuestras novedades"
                max={100}
                onCommit={(message) =>
                  putSponsors(
                    sponsors.map((item) =>
                      item.id === sponsor.id ? { ...item, message: message.trim() } : item,
                    ),
                  )
                }
              />
            </label>
          </div>
        ))}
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

function LogoButton({
  label,
  onUploaded,
}: {
  label: string;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          uploadFile(file, "broadcast")
            .then(onUploaded)
            .catch(() => undefined);
        }}
      />
    </>
  );
}
