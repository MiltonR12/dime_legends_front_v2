export const LANES = ["exp", "jungle", "mid", "gold", "roam"] as const;
export type Lane = (typeof LANES)[number];
export type Side = "blue" | "red";

/** Pantallas que se pueden mostrar en OBS, en el orden de una transmisión. */
export const SCREENS = ["espera", "presentacion", "draft", "carga", "marcador", "resultado", "mvp", "serie", "llave"] as const;
export type ScreenId = (typeof SCREENS)[number];
/** "nada" deja ver solo lo que haya detrás en OBS. */
export type OverlayId = ScreenId | "nada";

export const SCREEN_LABEL: Record<OverlayId, string> = {
  espera: "Espera",
  presentacion: "Presentación",
  draft: "Draft",
  carga: "Carga",
  marcador: "Marcador",
  resultado: "Resultado",
  mvp: "MVP",
  serie: "Serie",
  llave: "Llave",
  nada: "Sin pantalla",
};

export const SIDES = ["blue", "red"] as const satisfies readonly Side[];
export const isScreen = (value: string | undefined): value is ScreenId => SCREENS.some((screen) => screen === value);

export const BASES = [
  "salar", "brasa",
  "jardin", "glaciar", "vitral", "bosque",
  "dinastia", "abismo", "astral", "forja", "cromo", "tinta",
  "altiplano", "nocturna", "valle", "minimal", "estadio", "templo", "historieta", "carnaval",
] as const;
export type Base = (typeof BASES)[number];
export type DesignColors = { accent: string; blue: string; red: string; surface: string; ink: string };
export type Backdrop = "base" | "none" | "custom";

/** Estilo, colores y fondo: lo que se guarda en la galería. */
export type Look = { base: Base; colors: DesignColors; backdrop: Backdrop; backgroundUrl: string };

/** "clasico" es el aspecto anterior a la galería: no se puede elegir. */
export type DeskDesign = Omit<Look, "base"> & {
  base: Base | "clasico";
  from: { id: string; name: string } | null;
};

export const isVideoUrl = (url: string) => /\.(mp4|webm)(\?|$)/i.test(url);

export const LANE_LABEL: Record<Lane, string> = {
  exp: "EXP",
  jungle: "Jungla",
  mid: "Mid",
  gold: "Oro",
  roam: "Roam",
};

export type DeskPlayer = {
  id: string;
  nick: string;
  lane: Lane;
  heroSlug: string | null;
};

export type DeskTeam = {
  teamId: string | null;
  name: string;
  tag: string;
  logoUrl: string;
  color: string;
  players: DeskPlayer[];
};

export type DeskSponsor = { id: string; name: string; logoUrl: string; message?: string };
export type DeskCaster = { id: string; name: string; role: string };
export type DeskKda = {
  playerId: string;
  side: Side;
  kills: number;
  deaths: number;
  assists: number;
};

export type KdaStat = "kills" | "deaths" | "assists";

/** Fila del resultado tal como sale en pantalla. */
export type DeskRow = {
  side: Side;
  name: string;
  heroSlug: string | null;
  kills: number;
  deaths: number;
  assists: number;
  gold: number;
  level: number;
  mvp: boolean;
};

/** Partida ya guardada de la serie. El ganador va por equipo: los lados cambian. */
export type DeskGame = {
  id: string;
  winner: string;
  blue: string;
  red: string;
  durationSec: number;
  kills: { blue: number; red: number };
  picks: { blue: string[]; red: string[] };
};

export type BestOf = 1 | 3 | 5 | 7;

export type DeskClock = {
  running: boolean;
  startedAt: string | null;
  elapsedMs: number;
};

export const clockMs = (clock: DeskClock, now = Date.now()) => {
  if (!clock.running || !clock.startedAt) return clock.elapsedMs;
  const start = Date.parse(clock.startedAt);
  if (Number.isNaN(start)) return clock.elapsedMs;
  return clock.elapsedMs + Math.max(0, now - start);
};

export const formatClock = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

/** Qué nombre sale en el resultado: el que trae la partida o el de la inscripción. */
export type DeskNames = "game" | "registered";

export type DeskState = {
  tournament: {
    name: string;
    logoUrl: string;
    stage: string;
    /** Logo para la transmisión. logoUrl es el afiche del torneo. */
    brandUrl: string;
  };
  designs: Record<ScreenId, DeskDesign>;
  theme: {
    accent: string;
    background: string;
    ink: string;
    backgroundImageUrl: string;
  };
  sponsors: DeskSponsor[];
  casters: DeskCaster[];
  teams: { blue: DeskTeam; red: DeskTeam };
  bans: { blue: (string | null)[]; red: (string | null)[] };
  series: {
    bestOf: BestOf;
    score: { blue: number; red: number };
    id: string;
    battleId: string | null;
    games: DeskGame[];
  };
  clock: DeskClock;
  game: { kills: { blue: number; red: number } };
  result: {
    winner: Side | null;
    durationSec: number;
    kda: DeskKda[];
    /** Jugador elegido a mano como el mejor. */
    mvp: string | null;
    /** Datos leídos de la sala oficial. Vacío si se escribe a mano. */
    rows: DeskRow[];
    /** Partida del registro, cuando ya se guardó. */
    gameId: string | null;
  };
  names: DeskNames;
  wait: { title: string; until: string | null; battleId: string | null };
  activeOverlay: OverlayId;
  updatedAt: string;
};

/** Filas del resultado: las leídas de la sala oficial o, si no hay, las escritas a mano. */
export const resultRows = ({ result, teams }: DeskState): DeskRow[] => {
  if (result.rows.length) return result.rows;
  return SIDES.flatMap((side) =>
    teams[side].players.map((player) => {
      const kda = result.kda.find((row) => row.playerId === player.id);
      return {
        side,
        name: player.nick || LANE_LABEL[player.lane],
        heroSlug: player.heroSlug,
        kills: kda?.kills ?? 0,
        deaths: kda?.deaths ?? 0,
        assists: kda?.assists ?? 0,
        gold: 0,
        level: 0,
        mvp: result.mvp === player.id,
      };
    }),
  );
};

/** Todavía no hay resultado: ni llegó de la sala ni se escribió a mano. */
export const resultPending = ({ result }: DeskState) =>
  !result.gameId &&
  !result.winner &&
  !result.mvp &&
  !result.rows.length &&
  result.kda.every((row) => !row.kills && !row.deaths && !row.assists);

/** Falta saber quién fue el mejor. Una partida guardada, o leída de la sala, que vino sin MVP ya no lo va a tener. */
export const mvpPending = (desk: DeskState) =>
  !desk.result.gameId && !desk.result.rows.length && !resultRows(desk).some((row) => row.mvp);

export const winsNeeded = (bestOf: BestOf) => Math.floor(bestOf / 2) + 1;

/** Equipo que ya ganó la serie. */
export const seriesWinner = ({ series }: DeskState): Side | null =>
  SIDES.find((side) => series.score[side] >= winsNeeded(series.bestOf)) ?? null;

/** Cruce de la llave, sin datos personales. */
export type ScreenTeam = { id: string; name: string; image: string };
export type ScreenBattle = {
  id: string;
  round: number;
  group: "A" | "B" | null;
  date: string;
  one: ScreenTeam | null;
  two: ScreenTeam | null;
  score: { one: number; two: number };
  winner: string | null;
  next: string | null;
};

export type HeroCard = {
  slug: string;
  name: string;
  title: string;
  iconUrl: string;
  portraitUrl: string;
  /** Ilustración cuadrada y grande. Los que no la tienen usan el retrato. */
  artUrl?: string;
  /** Clip de entrada del héroe. Puede no existir para todos. */
  videoUrl?: string;
  lanes: string[];
  /** Clase del héroe: asesino, mago, tanque… */
  roles?: string[];
};

export type DeskEvent =
  | { type: "side"; side: Side; teamId: string }
  | { type: "match"; blue: string; red: string; battleId?: string }
  | { type: "nick"; side: Side; index: number; nick: string }
  | { type: "nextGame" }
  | { type: "hideResult" }
  | { type: "score"; side: Side; step: 1 | -1 }
  | { type: "kill"; side: Side; step: 1 | -1 }
  | { type: "mvp"; playerId: string | null }
  | { type: "names"; names: DeskNames }
  | { type: "brand"; url: string }
  | { type: "design"; screens: ScreenId[]; look?: Look; designId?: string }
  | { type: "wait"; title?: string; until?: string | null; battleId?: string | null }
  | {
      type: "slot";
      side: Side;
      kind: "ban" | "pick";
      index: number;
      heroSlug: string | null;
    }
  | { type: "series"; bestOf: BestOf; blue?: number; red?: number }
  | { type: "clock"; action: "start" | "pause" | "reset" }
  | { type: "kills"; blue?: number; red?: number }
  | { type: "result"; winner?: Side | null; durationSec?: number }
  | { type: "sponsors"; sponsors: DeskSponsor[] }
  | { type: "casters"; casters: DeskCaster[] }
  | { type: "stat"; playerId: string; stat: KdaStat; value: number }
  | { type: "stage"; stage: string }
  | { type: "overlay"; overlay: OverlayId }
  | { type: "clear" }
  | {
      type: "detected";
      bans: { blue: (string | null)[]; red: (string | null)[] };
      picks: { blue: (string | null)[]; red: (string | null)[] };
    };
