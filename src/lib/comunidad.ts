import type { IconType } from "react-icons"
import { FaDiscord, FaFacebookF, FaWhatsapp } from "react-icons/fa"
import { PERFILES } from "@/seo/seo"

type Canal = { nombre: string; texto: string; url: string; Icono: IconType }

/** Canales publicos. Se usan en el pie y en la pagina de contacto. */
export const COMUNIDAD: Canal[] = [
  { nombre: "WhatsApp", texto: "Entérate primero de cada fecha", url: "https://chat.whatsapp.com/LgwUb7ngTC5DYfjO5bOSyM", Icono: FaWhatsapp },
  { nombre: "Discord", texto: "Encuentra equipo y rivales", url: PERFILES.discord, Icono: FaDiscord },
  { nombre: "Facebook", texto: "Resultados y anuncios", url: PERFILES.facebook, Icono: FaFacebookF },
]

export const WHATSAPP = COMUNIDAD[0].url

const WHATSAPP_ADMIN = "59169795574"

const chatAdmin = (lineas: string[]) => `https://wa.me/${WHATSAPP_ADMIN}?text=${encodeURIComponent(lineas.join("\n"))}`

export const AUSPICIOS = chatAdmin([
  "¡Hola, Dime Legends! Me gustaría apoyar su próximo torneo. ¿Podemos hablar sobre las opciones de auspicio?",
])

type Contacto = { nombre: string; correo: string; telefono: string; mensaje: string }

/** Abre un chat con el administrador con el formulario de contacto ya escrito. */
export const escribirContacto = ({ nombre, correo, telefono, mensaje }: Contacto) =>
  chatAdmin(["Hola, escribo desde la página de contacto de Dime Legends.", `Nombre: ${nombre}`, `Correo: ${correo}`, `Teléfono: ${telefono}`, "", mensaje])

type Solicitante = { firstName?: string; lastName?: string; email?: string; page?: { name?: string | null } | null }

/** Abre un chat con el administrador y deja escrito el pedido para que habilite la cuenta como organizador. */
export const pedirOrganizador = (usuario: Solicitante) => {
  const nombre = [usuario.firstName, usuario.lastName].filter(Boolean).join(" ")
  const lineas = [
    "Hola, quiero que habilites mi cuenta como organizador en Dime Legends.",
    nombre && `Nombre: ${nombre}`,
    usuario.email && `Correo: ${usuario.email}`,
    usuario.page?.name && `Página: ${usuario.page.name}`,
  ].filter((linea): linea is string => !!linea)
  return chatAdmin(lineas)
}
