import type { IconType } from "react-icons"
import { FaDiscord, FaFacebookF, FaWhatsapp } from "react-icons/fa"

type Canal = { nombre: string; texto: string; url: string; Icono: IconType }

/** Canales publicos. Se usan en el pie y en la pagina de contacto. */
export const COMUNIDAD: Canal[] = [
  { nombre: "WhatsApp", texto: "Entérate primero de cada fecha", url: "https://chat.whatsapp.com/LgwUb7ngTC5DYfjO5bOSyM", Icono: FaWhatsapp },
  { nombre: "Discord", texto: "Encuentra equipo y rivales", url: "https://discord.gg/hKjwBn7m", Icono: FaDiscord },
  { nombre: "Facebook", texto: "Resultados y anuncios", url: "https://www.facebook.com/DimeLegendsBolivia", Icono: FaFacebookF },
]

export const WHATSAPP = COMUNIDAD[0].url
