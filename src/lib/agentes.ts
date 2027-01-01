/** Roles y rangos de Mobile Legends para buscar equipo. Las claves son las mismas del servidor. */
export const ROLES = [
  { valor: "gold", texto: "Oro" },
  { valor: "exp", texto: "Experiencia" },
  { valor: "mid", texto: "Medio" },
  { valor: "jungle", texto: "Jungla" },
  { valor: "roam", texto: "Roam" },
] as const

export type Rol = (typeof ROLES)[number]["valor"]

/** Lo que puede pedir un equipo: un rol o el suplente, que juega de cualquier rol. */
export const PUESTOS = [...ROLES, { valor: "sub", texto: "Suplente" }] as const
export type Puesto = Rol | "sub"

export const RANGOS = [
  { valor: "warrior", texto: "Guerrero" },
  { valor: "elite", texto: "Élite" },
  { valor: "master", texto: "Maestro" },
  { valor: "grandmaster", texto: "Gran Maestro" },
  { valor: "epic", texto: "Épico" },
  { valor: "legend", texto: "Leyenda" },
  { valor: "mythic", texto: "Mítico" },
  { valor: "mythical_honor", texto: "Honor Mítico" },
  { valor: "mythical_glory", texto: "Gloria Mítica" },
  { valor: "mythical_immortal", texto: "Inmortal Mítico" },
] as const

export type Rango = (typeof RANGOS)[number]["valor"]

export const textoRol = (rol?: string | null) => PUESTOS.find((item) => item.valor === rol)?.texto ?? rol ?? ""
export const textoRango = (rango?: string | null) => RANGOS.find((item) => item.valor === rango)?.texto ?? rango ?? ""

/** "Jungla y Roam", "2 Roam". */
export const rolesQueFaltan = (roles: string[]) => {
  const cuenta = new Map<string, number>()
  for (const rol of roles) cuenta.set(rol, (cuenta.get(rol) ?? 0) + 1)
  const partes = [...cuenta].map(([rol, n]) => (n > 1 ? `${n} ${textoRol(rol)}` : textoRol(rol)))
  return partes.length > 1 ? `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}` : (partes[0] ?? "")
}

/** Enlace de WhatsApp a un celular guardado con su código de país, con el mensaje ya escrito. */
export const enlaceWhatsapp = (celular: string, mensaje?: string) =>
  `https://wa.me/${celular.replace(/\D/g, "")}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ""}`

/** ¿Este jugador sirve para lo que pide el equipo? El suplente sirve para todos. */
export const sirvePara = (agente: { role: Rol; secondaryRole: Rol | null }, puestos: Puesto[]) =>
  puestos.includes("sub") || puestos.includes(agente.role) || (!!agente.secondaryRole && puestos.includes(agente.secondaryRole))
