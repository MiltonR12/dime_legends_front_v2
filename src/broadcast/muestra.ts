import { baseLook } from "./looks"
import { LANES, SCREENS, type DeskDesign, type DeskState, type DeskTeam, type ScreenBattle, type ScreenId } from "./types"

const emblem = (path: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#101c21"/><path d="${path}" fill="#f6f1e7"/></svg>`)}`

const CONDOR = emblem("M6 22 26 18l6 8 6-8 20 4-16 8-4 14-6 6-6-6-4-14z")
const JAGUAR = emblem("M12 12 24 18h16l12-6-2 22-10 16H24L14 34zM22 28l8 4-6 3zM42 28l-8 4 6 3zM28 42h8l-4 5z")

const team = (teamId: string, name: string, logoUrl: string, color: string, nicks: string[], heroes: string[]): DeskTeam => ({
  teamId,
  name,
  tag: "",
  logoUrl,
  color,
  players: LANES.map((lane, i) => ({ id: `${teamId}-${lane}`, nick: nicks[i], lane, heroSlug: heroes[i] })),
})

const blue = team("azul", "Cóndores", CONDOR, "#2F7BF6", ["Kael", "Sombra", "Nube", "Rayo", "Muro"], ["chou", "ling", "kagura", "claude", "tigreal"])
const red = team("rojo", "Jaguares", JAGUAR, "#F2404B", ["Inti", "Puma", "Quri", "Wayra", "Rumi"], ["paquito", "lancelot", "lunox", "miya", "khufra"])

const picks = (side: DeskTeam) => side.players.flatMap((player) => player.heroSlug ?? [])
const stats = [[4, 3, 9], [9, 1, 6], [3, 2, 11], [5, 2, 8], [0, 5, 17], [3, 4, 4], [5, 5, 3], [2, 3, 7], [3, 4, 5], [0, 5, 10]]

const rows = [blue, red].flatMap((side, s) =>
  side.players.map((player, i) => {
    const [kills, deaths, assists] = stats[s * 5 + i]
    return {
      side: s ? ("red" as const) : ("blue" as const),
      name: player.nick,
      heroSlug: player.heroSlug,
      kills,
      deaths,
      assists,
      gold: 8200 + kills * 610,
      level: 14,
      mvp: s === 0 && i === 1,
    }
  }),
)

const design: DeskDesign = { ...baseLook("altiplano"), from: null }

/** Mesa inventada, para mostrar un diseño sin depender de un torneo. */
export const SAMPLE_DESK: DeskState = {
  tournament: { name: "Copa de ejemplo", logoUrl: "", stage: "Semifinal", brandUrl: "" },
  designs: Object.fromEntries(SCREENS.map((screen) => [screen, design])) as Record<ScreenId, DeskDesign>,
  theme: { accent: "#FFBE2E", background: "#07181D", ink: "#F6F1E7", backgroundImageUrl: "" },
  sponsors: [
    { id: "1", name: "Patrocinador uno", logoUrl: emblem("M32 5 56 19 56 45 32 59 8 45 8 19z M32 17 18 25 18 39 32 47 46 39 46 25z"), message: "Conoce nuestras novedades" },
    { id: "2", name: "Patrocinador dos", logoUrl: emblem("M36 4 9 37h18l-2 23 30-36H36z"), message: "Visita nuestra tienda" },
    { id: "3", name: "Patrocinador tres", logoUrl: emblem("M5 48 23 16l8 14 9-19 19 37z"), message: "Descubre más en nuestras redes" },
  ],
  casters: [{ id: "a", name: "Dani", role: "Narra" }, { id: "b", name: "Vale", role: "Comenta" }],
  teams: { blue, red },
  bans: { blue: ["fanny", "gusion", "nana", "hayabusa", "angela"], red: ["estes", "diggie", "wanwan", "valentina", "aamon"] },
  series: {
    bestOf: 5,
    score: { blue: 2, red: 1 },
    id: "muestra",
    battleId: "b",
    games: [["azul", 21, 13], ["rojo", 9, 18], ["azul", 25, 16]].map(([winner, one, two], i) => ({
      id: String(i),
      winner: String(winner),
      blue: "azul",
      red: "rojo",
      durationSec: 840 + i * 97,
      kills: { blue: Number(one), red: Number(two) },
      picks: { blue: picks(blue), red: picks(red) },
    })),
  },
  clock: { running: false, startedAt: null, elapsedMs: 754_000 },
  game: { kills: { blue: 21, red: 13 } },
  result: { winner: "blue", durationSec: 1034, kda: [], mvp: null, rows, gameId: "2" },
  wait: { title: "Volvemos pronto", until: null, battleId: "b" },
  names: "game",
  activeOverlay: "presentacion",
  updatedAt: "2026-01-01T00:00:00.000Z",
}

const side = (id: string, name: string, image = "") => ({ id, name, image })
const condores = side("azul", "Cóndores", CONDOR)
const jaguares = side("rojo", "Jaguares", JAGUAR)
const date = "2026-01-01T20:30:00"

export const SAMPLE_BATTLES: ScreenBattle[] = [
  { id: "a", round: 1, group: "A", date, one: side("p", "Pumas"), two: side("z", "Zorros"), score: { one: 3, two: 0 }, winner: "p", next: "c" },
  { id: "b", round: 1, group: "A", date, one: condores, two: jaguares, score: { one: 2, two: 1 }, winner: null, next: "c" },
  { id: "c", round: 2, group: "A", date, one: side("p", "Pumas"), two: null, score: { one: 0, two: 0 }, winner: null, next: null },
]
