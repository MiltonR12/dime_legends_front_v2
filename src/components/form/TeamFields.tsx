import { useFormikContext } from "formik"
import ArrayInput from "./ArrayInput"
import CustomInput from "./CustomInput"
import InputUploadImage from "../input/InputUploadImage"

type Props = {
  /** El organizador escribe el capitán; en un equipo propio es la cuenta que lo crea. */
  withCaptain?: boolean
  withPhone?: boolean
}

/** Campos de un equipo, iguales para el jugador y para el organizador. */
function TeamFields({ withCaptain = false, withPhone = false }: Props) {
  const { values, isSubmitting } = useFormikContext<{ players: string[] }>()

  return (
    <>
      <InputUploadImage name="image" label="Logo del equipo" />
      <CustomInput label="Nombre del equipo" name="name" required disabled={isSubmitting} variant="dark" placeholder="Ej: Los Invencibles" />
      {withCaptain && (
        <CustomInput label="Capitán" name="captain" required disabled={isSubmitting} variant="dark" placeholder="Nombre o nick" />
      )}
      {withPhone && (
        <CustomInput label="Teléfono de contacto" name="phone" required disabled={isSubmitting} variant="dark" placeholder="Ej: +591 70000000" />
      )}
      <ArrayInput label="Jugadores" name="players" values={values.players} disabled={isSubmitting} />
    </>
  )
}

export default TeamFields
