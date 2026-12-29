import * as Yup from "yup"

/** Juego donde cada jugador se inscribe con su ID en lugar de su nombre. Igual que en el servidor. */
export const usesPlayerIds = (game?: string | null) => /^mobile legends/i.test(game?.trim() ?? "")

const PATTERN = /^(\d{5,12})\s*\(\s*(\d{3,6})\s*\)$/

export const isPlayerId = (value?: string | null) => !!value && PATTERN.test(value.trim())

/** "123456789 (1234)" en sus dos partes, también mientras se escribe. */
export const splitPlayerId = (value: string) => {
  const [id = "", server = ""] = value.split("(")
  return { id: id.replace(/\D/g, ""), server: server.replace(/\D/g, "") }
}

export const joinPlayerId = (id: string, server: string) => (server ? `${id} (${server})` : id)

/** Cómo mostrar a un jugador: su nombre del juego si se inscribió con su ID y ya se conoce. */
export const playerLabel = (player: string, names?: Record<string, string>) => names?.[player] ?? player

const accountOf = (value?: string | null) => splitPlayerId(value ?? "").id

export const playerIdsSchema = Yup.array()
  .of(
    Yup.string()
      .required("Escribe el ID y el servidor")
      .test("id", "Revisa el ID y el servidor: son los números de su perfil", (value) => isPlayerId(value))
      .test("repetido", "Este ID está repetido", function (value) {
        const all = (this.parent as string[]).map(accountOf)
        return !value || all.indexOf(accountOf(value)) === all.lastIndexOf(accountOf(value))
      })
  )
  .min(1, "Añade al menos un jugador")

/** Filas para escribir los ID: los que el equipo ya tiene y las que faltan hasta el mínimo. */
export const playerIdRows = (players: string[] = [], min = 1, max = 10) => {
  const known = players.filter(isPlayerId).slice(0, max)
  return [...known, ...Array<string>(Math.max(0, Math.max(1, min) - known.length)).fill("")]
}
