import * as Yup from "yup"

const name = Yup.string().trim().required("Escribe el nombre del equipo")
const captain = Yup.string().trim().required("Escribe el nombre del capitán")
const phone = Yup.string().trim().required("Escribe un teléfono de contacto")
const players = Yup.array()
  .of(Yup.string().trim().required("Escribe el nombre o quita este jugador"))
  .min(1, "Añade al menos un jugador")

/** Equipo propio de un jugador: el capitán es su cuenta. */
export const ownedTeamSchema = Yup.object({ name, phone, players })
/** Equipo que el organizador inscribe a mano. */
export const newTeamSchema = Yup.object({ name, captain, phone, players })
export const editTeamSchema = Yup.object({ name, captain, players })
