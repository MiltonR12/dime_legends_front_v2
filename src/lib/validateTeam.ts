import * as Yup from "yup"
import { playerIdsSchema } from "./mlbbId"

const name = Yup.string().trim().required("Escribe el nombre del equipo")
const captain = Yup.string().trim().required("Escribe el nombre del capitán")
const phone = Yup.string().trim().required("Escribe un teléfono de contacto")
const players = Yup.array()
  .of(Yup.string().trim().required("Escribe el nombre o quita este jugador"))
  .min(1, "Añade al menos un jugador")

const roster = (withIds: boolean) => (withIds ? playerIdsSchema : players)

/** Equipo propio de un jugador: el capitán es su cuenta. */
export const ownedTeamSchema = (withIds = false) => Yup.object({ name, phone, players: roster(withIds) })
/** Equipo que el organizador inscribe a mano. */
export const newTeamSchema = (withIds = false) => Yup.object({ name, captain, phone, players: roster(withIds) })
export const editTeamSchema = (withIds = false) => Yup.object({ name, captain, players: roster(withIds) })
