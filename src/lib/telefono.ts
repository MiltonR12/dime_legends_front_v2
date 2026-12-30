import { isPossiblePhoneNumber } from "react-phone-number-input"
import * as Yup from "yup"
import type { User } from "@/app/api/auth/auth.types"

/** Regla de todos los formularios que piden un teléfono. */
export const telefonoSchema = Yup.string()
  .required("Escribe tu teléfono")
  .test("telefono", "Revisa el teléfono, no parece completo", (valor) => !valor || isPossiblePhoneNumber(valor))

/** Google no da el número, y algunas cuentas viejas se guardaron con 0. */
export const faltaTelefono = (user: Pick<User, "contact">) => !user.contact

export const RUTA_TELEFONO = "/completar-registro"

export const pedirTelefono = (next: string) => `${RUTA_TELEFONO}?next=${encodeURIComponent(next)}`

/** A dónde va quien acaba de entrar: a dar su número si falta, o a donde iba. */
export const trasEntrar = (user: Pick<User, "contact">, next: string) => (faltaTelefono(user) ? pedirTelefono(next) : next)
