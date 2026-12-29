/**
 * Título, texto e imagen con que cada página aparece en Google y al compartirla.
 * Lo usa `functions/[[path]].ts` en el servidor: WhatsApp y Facebook no ejecutan JavaScript.
 */
export const SITIO = "Dime Legends"
export const TITULO_INICIO = "Dime Legends | Torneos de Mobile Legends y esports en Bolivia"

export type Seo = {
  titulo: string
  descripcion: string
  imagen: string
  /** Solo se declara el tamaño de las imágenes propias; el de un afiche no se conoce. */
  medida?: [ancho: number, alto: number]
  alt?: string
  noIndexar?: boolean
  datos?: Record<string, unknown>
}

type PaginaPublica = { name?: string; description?: string | null; image?: string | null; banner?: string | null }

export type TorneoPublico = {
  _id: string
  name: string
  game?: string
  dateStart?: string
  description?: string | null
  image?: string | null
  banners?: string[] | null
  award?: string[] | null
  status?: boolean
  phase?: "inscription" | "running" | "finished"
  payment?: { amount?: number } | null
  organizer?: { name?: string } | null
}

const MEDIDA: [number, number] = [1200, 630]

const ENTIDADES: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" }

/** Texto corrido, sin etiquetas HTML ni saltos de línea. */
export const textoPlano = (html?: string | null) =>
  (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (_, nombre: string) => ENTIDADES[nombre])
    .replace(/\s+/g, " ")
    .trim()

export const recortar = (texto: string, maximo: number) =>
  texto.length <= maximo ? texto : `${texto.slice(0, maximo - 1).replace(/\s+\S*$/, "")}…`

const escapar = (texto: string) =>
  texto.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

const conSitio = (nombre: string) => `${nombre} | ${SITIO}`

/** El servidor trabaja en UTC, por eso la zona va fija. */
const fechaBolivia = (valor?: string) => {
  const fecha = valor ? new Date(valor) : null
  if (!fecha || Number.isNaN(fecha.getTime())) return ""
  const zona = { timeZone: "America/La_Paz" } as const
  const dia = fecha.toLocaleDateString("es", { ...zona, weekday: "short", day: "numeric", month: "short" })
  const hora = fecha.toLocaleTimeString("es", { ...zona, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
  return `${dia}, ${hora}`
}

const ARTE: [RegExp, string][] = [
  [/mobile legends|dota|league of legends|wild rift|honor of kings/i, "moba"],
  [/free fire|fortnite|pubg|apex|warzone/i, "royale"],
  [/counter|valorant|overwatch|call of duty|rainbow|left 4/i, "shooter"],
]

const imagenPropia = (origen: string, juego = "") =>
  `${origen}/compartir/${ARTE.find(([patron]) => patron.test(juego))?.[1] ?? "general"}.jpg`

const FIJAS: Record<string, [titulo: string, descripcion: string]> = {
  "/": [
    TITULO_INICIO,
    "Encuentra torneos de Mobile Legends, Free Fire y más juegos, inscribe a tu equipo y sigue las llaves en vivo. También puedes organizar tu propio torneo.",
  ],
  "/torneos": [
    conSitio("Torneos con inscripciones abiertas"),
    "Mira los torneos de esports que vienen: fecha, premios, costo de inscripción y cupos. Elige el tuyo e inscribe a tu equipo.",
  ],
  "/sobre-nosotros": [conSitio("Sobre nosotros"), "Conoce a Dime Legends, la comunidad boliviana de torneos de esports."],
  "/contacto": [conSitio("Contacto"), "Escríbenos para organizar un torneo, auspiciar o resolver dudas sobre tu inscripción."],
}

export const seoFijo = (ruta: string, origen: string): Seo => {
  const [titulo, descripcion] = FIJAS[ruta] ?? FIJAS["/"]
  return {
    titulo,
    descripcion,
    imagen: imagenPropia(origen),
    medida: MEDIDA,
    ...(ruta === "/" && {
      datos: { "@type": "Organization", name: SITIO, url: `${origen}/`, logo: `${origen}/logo.png` },
    }),
  }
}

export const seoTorneo = (torneo: TorneoPublico, origen: string): Seo => {
  const nombre = textoPlano(torneo.name)
  const afiche = torneo.banners?.find(Boolean) || torneo.image
  const premio = textoPlano(torneo.award?.find(Boolean))
  const precio = Number(torneo.payment?.amount) || 0
  const cuando = fechaBolivia(torneo.dateStart)
  const datos =
    torneo.phase === "finished"
      ? ["Torneo finalizado", torneo.game]
      : [
          torneo.game && `🎮 ${torneo.game}`,
          cuando && `📅 ${cuando}`,
          precio ? `🎟️ ${precio} Bs` : "🎟️ Gratis",
          premio && `🏆 ${recortar(premio, 40)}`,
        ]
  const resumen = datos.filter(Boolean).join(" · ")
  const texto = textoPlano(torneo.description)

  return {
    titulo: conSitio(recortar(nombre, 70)),
    descripcion: recortar(texto ? `${resumen}. ${texto}` : resumen, 200),
    imagen: afiche || imagenPropia(origen, torneo.game),
    medida: afiche ? undefined : MEDIDA,
    alt: `Afiche de ${nombre}`,
    noIndexar: torneo.status === false,
    datos: {
      "@type": "Event",
      name: nombre,
      startDate: torneo.dateStart,
      description: recortar(texto || resumen, 300),
      image: [afiche || imagenPropia(origen, torneo.game)],
      ...(torneo.organizer?.name && { organizer: { "@type": "Organization", name: textoPlano(torneo.organizer.name) } }),
    },
  }
}

export const seoPagina = (pagina: PaginaPublica, origen: string, tipo: "equipo" | "organizador"): Seo => {
  const nombre = textoPlano(pagina.name)
  const imagen = pagina.banner || pagina.image
  const porDefecto =
    tipo === "equipo"
      ? `Mira el equipo ${nombre} y los torneos que juega en ${SITIO}.`
      : `Torneos organizados por ${nombre} en ${SITIO}.`
  return {
    titulo: conSitio(recortar(nombre, 70)),
    descripcion: recortar(textoPlano(pagina.description) || porDefecto, 200),
    imagen: imagen || imagenPropia(origen),
    medida: imagen ? undefined : MEDIDA,
    alt: nombre,
  }
}

export const seoNoEncontrado = (origen: string): Seo => ({
  ...seoFijo("/", origen),
  titulo: conSitio("Página no encontrada"),
  datos: undefined,
  noIndexar: true,
})

const etiquetas = (seo: Seo, url: string) => {
  const meta = (clave: "name" | "property", nombre: string, valor: string) =>
    `<meta ${clave}="${nombre}" content="${escapar(valor)}" />`
  return [
    `<title>${escapar(seo.titulo)}</title>`,
    meta("name", "description", seo.descripcion),
    meta("name", "robots", seo.noIndexar ? "noindex, follow" : "index, follow, max-image-preview:large"),
    ...(seo.noIndexar ? [] : [`<link rel="canonical" href="${escapar(url)}" />`]),
    meta("property", "og:site_name", SITIO),
    meta("property", "og:locale", "es_BO"),
    meta("property", "og:type", "website"),
    meta("property", "og:url", url),
    meta("property", "og:title", seo.titulo),
    meta("property", "og:description", seo.descripcion),
    meta("property", "og:image", seo.imagen),
    ...(seo.medida
      ? [meta("property", "og:image:width", `${seo.medida[0]}`), meta("property", "og:image:height", `${seo.medida[1]}`)]
      : []),
    meta("property", "og:image:alt", seo.alt ?? SITIO),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", seo.titulo),
    meta("name", "twitter:description", seo.descripcion),
    meta("name", "twitter:image", seo.imagen),
    ...(seo.datos
      ? [
          `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...seo.datos }).replace(/</g, "\\u003c")}</script>`,
        ]
      : []),
  ].join("\n    ")
}

/** Cambia el bloque marcado en `index.html`. Sin las marcas, devuelve la página igual. */
export const ponerSeo = (html: string, seo: Seo, url: string) =>
  html.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => etiquetas(seo, url))

export const sitemap = (origen: string, entradas: { ruta: string; fecha?: string }[]) => {
  const urls = entradas.map(
    ({ ruta, fecha }) =>
      `  <url><loc>${escapar(origen + ruta)}</loc>${fecha ? `<lastmod>${escapar(fecha)}</lastmod>` : ""}</url>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
}

export const RUTAS_FIJAS = Object.keys(FIJAS)
