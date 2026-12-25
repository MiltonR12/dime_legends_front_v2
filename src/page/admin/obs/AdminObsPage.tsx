import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useTeamsByTournament } from "@/hooks/team";
import { useBattles } from "@/hooks/battle";
import type { Team } from "@/app/api/team/team.types";
import type { TBattle } from "@/app/api/battle/battle.types";
import { useTournament } from "@/hooks/tournament";
import PageHeader from "@/components/admin/PageHeader";
import PageLoading from "@/components/admin/PageLoading";
import ModalDelete from "@/components/modals/ModalDelete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getHeroesApi,
  openDeskApi,
  updateDeskApi,
} from "@/app/api/broadcast/broadcastApi";
import { CustomToast } from "@/lib/handleToast";
import { deskSocket } from "@/broadcast/socket";
import {
  clockMs,
  fillDesk,
  formatClock,
  LANE_LABEL,
  type DeskClock,
  type DeskEvent,
  type DeskState,
  type HeroCard,
  type Side,
} from "@/broadcast/types";
import {
  BackgroundField,
  DeskCredits,
  MatchClose,
  TeamPicker,
} from "./DeskPanels";
import { DeskSelect } from "./DeskSelect";
import HeroPicker from "./HeroPicker";
import ObsConnect from "./ObsConnect";

const NO_TEAMS: Team[] = [];

const SCREEN_LABEL = {
  presentacion: "Presentación",
  draft: "Draft",
  marcador: "Marcador",
  resultado: "Resultado",
} as const;

function SeriesClock({
  clock,
  onAction,
}: {
  clock: DeskClock;
  onAction: (action: "start" | "pause" | "reset") => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!clock.running) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [clock.running, clock.startedAt]);

  return (
    <div className="flex items-center gap-2">
      <span className="min-w-16 text-lg tabular-nums text-admin-text">
        {formatClock(clockMs(clock, now))}
      </span>
      <Button
        type="button"
        variant="outline"
        disabled={clock.running}
        onClick={() => onAction("start")}
      >
        Iniciar
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled={!clock.running}
        onClick={() => onAction("pause")}
      >
        Pausar
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => onAction("reset")}
      >
        Reiniciar
      </Button>
    </div>
  );
}

type Pair = { blue: number; red: number };

/** Un número por lado, con el lado escrito: el color solo no basta. */
function SidePair({ legend, value, onChange }: { legend: string; value: Pair; onChange: (next: Pair) => void }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-[13px] leading-5 text-admin-muted">{legend}</legend>
      <div className="flex gap-3">
        {(["blue", "red"] as const).map((side) => (
          <label key={side} className="flex items-center gap-2 text-sm text-admin-text">
            {side === "blue" ? "Azul" : "Rojo"}
            <Input
              type="number"
              min={0}
              value={value[side]}
              onChange={(event) => onChange({ blue: value.blue, red: value.red, [side]: Number(event.target.value) })}
              className="w-20 tabular-nums"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function bestOfFrom(value: string): 1 | 3 | 5 | 7 {
  if (value === "1") return 1;
  if (value === "5") return 5;
  if (value === "7") return 7;
  return 3;
}

type Slot = {
  side: Side;
  kind: "ban" | "pick";
  index: number;
  current: string | null;
};

const takenHeroes = (desk: DeskState, current: string | null) => {
  const taken = new Set<string>();
  for (const side of ["blue", "red"] as const) {
    for (const slug of desk.bans[side] ?? []) if (slug) taken.add(slug);
    for (const player of desk.teams[side].players) {
      if (player.heroSlug) taken.add(player.heroSlug);
    }
  }
  if (current) taken.delete(current);
  return taken;
};

const dayKey = (value: string | Date) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const dayLabel = (key: string) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("es", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

const clockOf = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
};

const paired = (battle: TBattle) => {
  if (battle.status === "cancelled" || battle.status === "canceled") return null;
  if (!battle.teamOne?._id || !battle.teamOne.name) return null;
  if (!battle.teamTwo?._id || !battle.teamTwo.name) return null;
  return { one: battle.teamOne, two: battle.teamTwo };
};

const battleLabel = (battle: TBattle) => {
  const teams = paired(battle);
  if (!teams) return "";
  const group = battle.group ? ` · Grupo ${battle.group}` : "";
  const hour = clockOf(battle.date);
  return `${teams.one.name} vs ${teams.two.name} · Ronda ${battle.round}${group}${hour ? ` · ${hour}` : ""}`;
};

function AdminObsPage() {
  const { id = "" } = useParams();
  const { data: tournament, isLoading } = useTournament(id);
  const { data: teams = NO_TEAMS } = useTeamsByTournament(id);
  const { data: battles = [] } = useBattles(id);
  const [desk, setDesk] = useState<DeskState | null>(null);
  const [heroes, setHeroes] = useState<HeroCard[]>([]);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [error, setError] = useState("");
  const [custom, setCustom] = useState(false);
  const [day, setDay] = useState("");
  const [battleId, setBattleId] = useState("");
  const accepted = teams.filter((team) => team.status === "active");
  const heroMap = useMemo(
    () => new Map(heroes.map((hero) => [hero.slug, hero])),
    [heroes],
  );
  const playable = useMemo(() => {
    const rows = battles.filter((battle) => paired(battle) !== null);
    return [...rows].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  }, [battles]);
  const days = useMemo(
    () =>
      [...new Set(playable.map((battle) => dayKey(battle.date)).filter(Boolean))].sort(),
    [playable],
  );
  const shown =
    day && day !== "all"
      ? playable.filter((battle) => dayKey(battle.date) === day)
      : playable;

  useEffect(() => {
    if (day || days.length === 0) return;
    const today = dayKey(new Date());
    setDay(days.find((item) => item >= today) ?? "all");
  }, [day, days]);

  useEffect(() => {
    if (!id || tournament?.game !== "Mobile Legends") return;
    let alive = true;
    const socket = deskSocket();
    const token = localStorage.getItem("token") ?? "";
    getHeroesApi()
      .then((rows) => {
        if (alive) setHeroes(rows);
      })
      .catch(() => undefined);
    openDeskApi(id)
      .then((state) => {
        if (!alive) return;
        setDesk(fillDesk(state));
        socket.connect();
        socket.emit("desk:join", { tournamentId: id, token });
        socket.on("desk:state", (next: DeskState) => setDesk(fillDesk(next)));
      })
      .catch(() => {
        if (alive) setError("No se pudo abrir la mesa.");
      });
    return () => {
      alive = false;
      socket.disconnect();
    };
  }, [id, tournament?.game]);

  const [askClear, setAskClear] = useState(false);

  async function send(event: DeskEvent) {
    setError("");
    try {
      setDesk(fillDesk(await updateDeskApi(id, event)));
    } catch {
      setError("No se guardó el cambio.");
    }
  }

  if (isLoading) {
    return (
      <PageLoading />
    );
  }

  if (!tournament || tournament.game !== "Mobile Legends") {
    return (
      <p className="text-sm text-admin-muted">
        La mesa OBS está en los torneos de Mobile Legends.
      </p>
    );
  }

  if (!desk) {
    return (
      <p className="text-sm text-admin-muted">
        {error || "Abriendo la mesa..."}
      </p>
    );
  }

  const urls = (
    ["presentacion", "draft", "marcador", "resultado"] as const
  ).map((screen) => ({
    screen,
    href: `${window.location.origin}/obs/${id}/${screen}`,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-5 text-admin-text">
      <PageHeader
        title="Transmisión"
        description="Lo que cambies aquí se ve al instante en las pantallas de OBS."
      />

      <Tabs defaultValue="draft">
        <TabsList>
          {(
            [
              ["draft", "Draft"],
              ["serie", "Serie"],
              ["cierre", "Cierre"],
              ["obs", "OBS"],
            ] as const
          ).map(([value, label]) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {error && <p role="alert" className="mt-3 text-sm text-admin-danger">{error}</p>}

        <TabsContent value="draft" className="mt-4 space-y-4">
      <BackgroundField
        url={desk.theme.backgroundImageUrl}
        onChange={(url) => send({ type: "background", url })}
        onError={setError}
      />
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => setAskClear(true)}
        >
          Vaciar draft
        </Button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <DeskSelect
          label="Día"
          className="w-44"
          value={day || "all"}
          onChange={(next) => {
            setDay(next);
            setBattleId("");
          }}
          options={[
            { value: "all", label: "Todas" },
            ...days.map((item) => ({ value: item, label: dayLabel(item) })),
          ]}
        />
        <DeskSelect
          label="Batalla"
          className="min-w-72 flex-1"
          value={battleId || "none"}
          placeholder="Elegir partido"
          onChange={(next) => {
            if (next === "none") {
              setBattleId("");
              return;
            }
            setBattleId(next);
            const battle = shown.find((item) => item._id === next);
            const teams = battle ? paired(battle) : null;
            if (!teams) return;
            send({ type: "match", blue: teams.one._id, red: teams.two._id });
          }}
          options={[
            { value: "none", label: "Elegir partido" },
            ...shown.map((battle) => ({
              value: battle._id,
              label: battleLabel(battle),
            })),
          ]}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!desk.teams.blue.teamId || !desk.teams.red.teamId}
          onClick={() => {
            const blue = desk.teams.red.teamId;
            const red = desk.teams.blue.teamId;
            if (!blue || !red) return;
            send({ type: "match", blue, red });
          }}
        >
          Invertir
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setCustom((open) => !open)}
        >
          Elegir equipos a mano
        </Button>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        {(["blue", "red"] as const).map((side) => (
          <section key={side} className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2
                className="text-sm font-medium"
                style={{ color: desk.teams[side].color }}
              >
                {side === "blue" ? "Azul" : "Rojo"}
                {desk.teams[side].name ? ` · ${desk.teams[side].name}` : ""}
              </h2>
              {custom ? (
                <TeamPicker
                  teams={accepted}
                  teamId={desk.teams[side].teamId}
                  onPick={(teamId) => {
                    setBattleId("");
                    send({ type: "side", side, teamId });
                  }}
                />
              ) : null}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {desk.bans[side].map((slug, index) => (
                <SlotButton
                  key={`ban-${index}`}
                  label="Ban"
                  hero={slug ? heroMap.get(slug) : undefined}
                  onClick={() =>
                    setSlot({ side, kind: "ban", index, current: slug })
                  }
                />
              ))}
            </div>
            <div className="space-y-2">
              {desk.teams[side].players.map((player, index) => (
                <button
                  key={player.id}
                  type="button"
                  onClick={() =>
                    setSlot({
                      side,
                      kind: "pick",
                      index,
                      current: player.heroSlug,
                    })
                  }
                  className="flex w-full items-center gap-3 rounded-md border border-admin-border bg-admin-surface p-2 text-left hover:border-admin-accent"
                >
                  <span className="grid h-14 w-12 place-items-center overflow-hidden rounded-sm bg-admin-input text-xl text-admin-muted">
                    {player.heroSlug && heroMap.get(player.heroSlug) ? (
                      <img
                        src={heroMap.get(player.heroSlug)?.iconUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Plus className="h-5 w-5" />
                    )}
                  </span>
                  <span>
                    <span className="block text-sm">
                      {player.nick || "Sin jugador"}
                    </span>
                    <span className="block text-[13px] leading-5 text-admin-muted">
                      {LANE_LABEL[player.lane]}
                      {player.heroSlug
                        ? ` · ${heroMap.get(player.heroSlug)?.name ?? ""}`
                        : ""}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <label className="block max-w-xs text-[13px] leading-5 text-admin-muted">
        Fase en pantalla
        <Input
          value={desk.tournament.stage}
          onChange={(event) =>
            setDesk({
              ...desk,
              tournament: { ...desk.tournament, stage: event.target.value },
            })
          }
          onBlur={() =>
            send({ type: "stage", stage: desk.tournament.stage })
          }
          className="mt-1.5"
        />
      </label>
      <DeskCredits desk={desk} send={send} onError={setError} />
        </TabsContent>

        <TabsContent value="serie" className="mt-4">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
        <DeskSelect
          label="Formato"
          className="w-32"
          value={String(desk.series.bestOf)}
          onChange={(next) => send({ type: "series", bestOf: bestOfFrom(next), ...desk.series.score })}
          options={[1, 3, 5, 7].map((value) => ({ value: String(value), label: `Bo${value}` }))}
        />
        <SidePair
          legend="Mapas ganados"
          value={desk.series.score}
          onChange={(score) => send({ type: "series", bestOf: desk.series.bestOf, ...score })}
        />
        <SidePair legend="Kills" value={desk.game.kills} onChange={(kills) => send({ type: "kills", ...kills })} />
        <div className="space-y-1.5">
          <p className="text-[13px] leading-5 text-admin-muted">Reloj de la partida</p>
          <SeriesClock clock={desk.clock} onAction={(action) => send({ type: "clock", action })} />
        </div>
      </div>
        </TabsContent>

        <TabsContent value="cierre" className="mt-4">
      <MatchClose desk={desk} heroes={heroMap} send={send} />
        </TabsContent>

        <TabsContent value="obs" className="mt-4 space-y-6">
      <ObsConnect
        heroes={heroes}
        onApply={(slots) => send({ type: "detected", ...slots })}
      />

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Enlaces para OBS</h2>
        {urls.map((item) => (
          <div key={item.screen} className="flex items-center gap-3 text-sm">
            <span className="w-24 shrink-0 text-admin-muted">
              {SCREEN_LABEL[item.screen]}
            </span>
            <code className="min-w-0 flex-1 truncate text-admin-text">{item.href}</code>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Copiar el enlace de ${SCREEN_LABEL[item.screen]}`}
              onClick={() =>
                navigator.clipboard
                  .writeText(item.href)
                  .then(() => CustomToast.info("Enlace copiado"))
                  .catch(() => CustomToast.error("No se pudo copiar el enlace"))
              }
            >
              Copiar
            </Button>
          </div>
        ))}
      </section>
        </TabsContent>
      </Tabs>

      <ModalDelete
        isOpen={askClear}
        onClose={() => setAskClear(false)}
        onSuccess={() => {
          setAskClear(false);
          send({ type: "clear" });
        }}
        title="¿Vaciar el draft?"
        description="Se quitan los bans y los personajes elegidos. Si estás en vivo, también desaparecen de la pantalla."
        confirmLabel="Vaciar draft"
      />

      <HeroPicker
        open={slot != null}
        title={slot?.kind === "ban" ? "Ban" : "Personaje"}
        heroes={heroes}
        current={slot?.current ?? null}
        taken={takenHeroes(desk, slot?.current ?? null)}
        onOpenChange={(open) => {
          if (!open) setSlot(null);
        }}
        onPick={(heroSlug) => {
          if (!slot) return;
          send({
            type: "slot",
            side: slot.side,
            kind: slot.kind,
            index: slot.index,
            heroSlug,
          });
          setSlot(null);
        }}
      />
    </div>
  );
}

function SlotButton({
  label,
  hero,
  onClick,
}: {
  label: string;
  hero?: HeroCard;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid aspect-square place-items-center overflow-hidden rounded-md border border-admin-border bg-admin-input text-admin-muted transition-colors duration-150 hover:border-admin-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
      aria-label={hero ? `${label}: ${hero.name}` : label}
    >
      {hero ? (
        <img
          src={hero.iconUrl}
          alt={hero.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <Plus className="h-4 w-4" />
      )}
    </button>
  );
}

export default AdminObsPage;
