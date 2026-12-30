import type { Side } from "./types";

type Step = { side: Side; action: "ban" | "pick" };

const bans = (count: number): Step[] =>
  Array.from({ length: count }, (_, index) => ({
    side: index % 2 === 0 ? "blue" : "red",
    action: "ban",
  }));

/** Orden de torneo. */
const TOURNAMENT_STEPS: Step[] = [
  ...bans(6),
  { side: "blue", action: "pick" },
  { side: "red", action: "pick" },
  { side: "red", action: "pick" },
  { side: "blue", action: "pick" },
  { side: "blue", action: "pick" },
  { side: "red", action: "pick" },
  { side: "red", action: "ban" },
  { side: "blue", action: "ban" },
  { side: "red", action: "ban" },
  { side: "blue", action: "ban" },
  { side: "red", action: "pick" },
  { side: "blue", action: "pick" },
  { side: "blue", action: "pick" },
  { side: "red", action: "pick" },
];

/** Lugar del draft: el ban o el personaje número `index` de un equipo. */
export type DraftSlot = { side: Side; kind: "ban" | "pick"; index: number };

/** Los veinte lugares en el orden en que se eligen. */
export const DRAFT_ORDER: DraftSlot[] = TOURNAMENT_STEPS.map(({ side, action }, at) => ({
  side,
  kind: action,
  index: TOURNAMENT_STEPS.slice(0, at).filter((step) => step.side === side && step.action === action).length,
}));

export const sameSlot = (a: DraftSlot | null, b: DraftSlot | null) =>
  a?.side === b?.side && a?.kind === b?.kind && a?.index === b?.index;
