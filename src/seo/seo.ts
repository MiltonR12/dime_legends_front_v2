/**
 * Título, texto e imagen con que cada página aparece en Google y al compartirla.
 * Lo usa `functions/[[path]].ts` en el servidor: WhatsApp y Facebook no ejecutan JavaScript.
 */
export const SITIO = "Dime Legends"
/** La dirección que debe quedar en Google, aunque la web también se abra desde otras. */
export const DOMINIO = "https://dime-legends.com"
/** Perfiles oficiales: Google los usa para saber que la web y esas páginas son lo mismo. */
export const PERFILES = { facebook: "https://www.facebook.com/DimeLegendsBolivia", discord: "https://discord.gg/hKjwBn7m" }
export const TITULO_INICIO = "Dime Legends | Torneos de Mobile Legends y esports en Bolivia"

export type Seo = {
  titulo: string
  descripcion: string
  imagen: string
  /** Solo se declara el tamaño de las imágenes propias; el de un afiche no se conoce. */
  medida?: [ancho: number, alto: number]
  alt?: string
  noIndexar?: boolean
  /** Bloques de datos para buscadores (schema.org). */
  datos?: Record<string, unknown>[]
  /** Texto que se ve mientras carga la web. Los buscadores que no ejecutan JavaScript solo leen esto. */
  contenido?: { titulo: string; texto: string }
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
    // La negrita y los enlaces van dentro de una frase: quitarlos no separa palabras.
    .replace(/<\/?(strong|b|em|i|u|s|a)(\s[^>]*)?>/gi, "")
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

const MARCA: Record<string, unknown>[] = [
  { "@type": "WebSite", name: SITIO, alternateName: ["Dime Legends Bolivia", "DimeLegends"], url: `${DOMINIO}/`, inLanguage: "es-BO" },
  {
    "@type": "Organization",
    name: SITIO,
    alternateName: "Dime Legends Bolivia",
    url: `${DOMINIO}/`,
    logo: `${DOMINIO}/logo.png`,
    description: "Comunidad boliviana de torneos de Mobile Legends, Free Fire y otros esports.",
    address: { "@type": "PostalAddress", addressLocality: "El Alto", addressRegion: "La Paz", addressCountry: "BO" },
    sameAs: Object.values(PERFILES),
  },
]

const FIJAS: Record<string, [titulo: string, descripcion: string]> = {
  "/": [
    TITULO_INICIO,
    "Dime Legends reúne los torneos de Mobile Legends, Free Fire y más juegos en Bolivia. Inscribe a tu equipo, sigue las llaves u organiza tu propio torneo.",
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
    contenido: { titulo: ruta === "/" ? SITIO : titulo.replace(` | ${SITIO}`, ""), texto: descripcion },
    ...(ruta === "/" && { datos: MARCA }),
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
    contenido: { titulo: nombre, texto: recortar(texto ? `${resumen}. ${texto}` : resumen, 600) },
    // Sin "Event": Google exige un lugar físico y rechaza los torneos en línea.
    datos: [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${origen}/` },
          { "@type": "ListItem", position: 2, name: "Torneos", item: `${origen}/torneos` },
          { "@type": "ListItem", position: 3, name: nombre },
        ],
      },
    ],
  }
}

export const seoPagina = (pagina: PaginaPublica, origen: string, tipo: "equipo" | "organizador"): Seo => {
  const nombre = textoPlano(pagina.name)
  const imagen = pagina.banner || pagina.image
  const texto = textoPlano(pagina.description)
  const porDefecto =
    tipo === "equipo"
      ? `Mira el equipo ${nombre} y los torneos que juega en ${SITIO}.`
      : `Torneos organizados por ${nombre} en ${SITIO}.`
  return {
    titulo: conSitio(recortar(nombre, 70)),
    descripcion: recortar(texto || porDefecto, 200),
    contenido: { titulo: nombre, texto: recortar(texto || porDefecto, 600) },
    imagen: imagen || imagenPropia(origen),
    medida: imagen ? undefined : MEDIDA,
    alt: nombre,
  }
}

export const seoNoEncontrado = (origen: string): Seo => ({
  ...seoFijo("/", origen),
  titulo: conSitio("Página no encontrada"),
  contenido: { titulo: "Página no encontrada", texto: "La página que buscas no existe o cambió de lugar." },
  datos: undefined,
  noIndexar: true,
})

const etiquetas = (seo: Seo, url: string, canonica: string) => {
  const meta = (clave: "name" | "property", nombre: string, valor: string) =>
    `<meta ${clave}="${nombre}" content="${escapar(valor)}" />`
  return [
    `<title>${escapar(seo.titulo)}</title>`,
    meta("name", "description", seo.descripcion),
    meta("name", "robots", seo.noIndexar ? "noindex, follow" : "index, follow, max-image-preview:large"),
    ...(seo.noIndexar ? [] : [`<link rel="canonical" href="${escapar(canonica)}" />`]),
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
    ...(seo.datos ?? []).map(
      (dato) =>
        `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...dato }).replace(/</g, "\\u003c")}</script>`,
    ),
  ].join("\n    ")
}

const ENLACES = [
  ["/", "Inicio"],
  ["/torneos", "Torneos"],
  ["/sobre-nosotros", "Sobre nosotros"],
  ["/contacto", "Contacto"],
]

/** React borra esto al arrancar. La clase `carga` lo muestra solo si la web tarda. */
const portada = ({ titulo, texto }: NonNullable<Seo["contenido"]>) =>
  [
    `<main class="carga mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">`,
    `<h1 class="titular break-words text-5xl sm:text-6xl">${escapar(titulo)}</h1>`,
    `<p class="mt-5 text-lg text-noche-100">${escapar(texto)}</p>`,
    `<nav class="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 font-semibold text-maiz-500">`,
    ...ENLACES.map(([ruta, nombre]) => `<a href="${ruta}">${nombre}</a>`),
    `</nav></main>`,
  ].join("")

/**
 * Cambia el bloque marcado en `index.html` y pone el texto inicial. Sin las marcas, devuelve la página igual.
 * `canonica` es la dirección que debe guardar Google cuando no es la misma que se está abriendo.
 */
export const ponerSeo = (html: string, seo: Seo, url: string, canonica = url) =>
  html
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => etiquetas(seo, url, canonica))
    .replace('<div id="root"></div>', (vacio) => (seo.contenido ? `<div id="root">${portada(seo.contenido)}</div>` : vacio))

export const sitemap = (origen: string, entradas: { ruta: string; fecha?: string }[]) => {
  const urls = entradas.map(
    ({ ruta, fecha }) =>
      `  <url><loc>${escapar(origen + ruta)}</loc>${fecha ? `<lastmod>${escapar(fecha)}</lastmod>` : ""}</url>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
}

export const RUTAS_FIJAS = Object.keys(FIJAS)
