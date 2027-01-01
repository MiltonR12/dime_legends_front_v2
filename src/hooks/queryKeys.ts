export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  users: {
    all: ["users"] as const,
  },
  battles: {
    all: ["battles"] as const,
    list: (tournamentId: string) => ["battles", tournamentId] as const,
    bracket: (tournamentId: string) => ["battles", "bracket", tournamentId] as const,
  },
  teams: {
    all: ["teams"] as const,
    list: (tournamentId: string) => ["teams", tournamentId] as const,
    mine: ["teams", "mine"] as const,
    public: (id: string) => ["teams", "public", id] as const,
    join: (code: string) => ["teams", "join", code] as const,
  },
  agents: {
    all: ["agents"] as const,
    board: (tournamentId: string) => ["agents", tournamentId] as const,
    captain: (tournamentId: string, teamId: string) => ["agents", tournamentId, "team", teamId] as const,
    organizer: (tournamentId: string) => ["agents", tournamentId, "organizer"] as const,
    notices: ["agents", "notices"] as const,
  },
  players: {
    name: (player: string) => ["players", player] as const,
  },
  results: {
    all: ["results"] as const,
    mine: ["results", "mine"] as const,
    list: (tournamentId: string) => ["results", tournamentId] as const,
  },
  broadcast: {
    heroes: ["broadcast", "heroes"] as const,
    bracket: (tournamentId: string) => ["broadcast", tournamentId, "bracket"] as const,
    games: (tournamentId: string) => ["broadcast", tournamentId, "games"] as const,
    history: (tournamentId: string) => ["broadcast", tournamentId, "history"] as const,
    room: (tournamentId: string, pair: string) => ["broadcast", tournamentId, "room", pair] as const,
  },
  designs: {
    all: ["designs"] as const,
    list: ["designs", "list"] as const,
    pending: ["designs", "pending"] as const,
  },
  pages: {
    organizers: ["page", "organizers"] as const,
  },
  tournaments: {
    all: ["tournaments"] as const,
    list: ["tournaments", "list"] as const,
    mine: ["tournaments", "mine"] as const,
    summary: ["tournaments", "summary"] as const,
    detail: (id: string) => ["tournaments", id] as const,
    staff: (id: string) => ["tournaments", id, "staff"] as const,
    myInvites: ["tournaments", "invites", "mine"] as const,
    invite: (token: string) => ["tournaments", "invites", token] as const,
    creators: (query: string) => ["tournaments", "creators", query] as const,
    organizer: (id: string) => ["page", "public", id] as const,
  },
}
