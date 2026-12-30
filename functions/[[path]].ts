import {
  DOMINIO,
  RUTAS_FIJAS,
  ponerSeo,
  seoFijo,
  seoNoEncontrado,
  seoPagina,
  seoTorneo,
  sitemap,
  type Seo,
} from "../src/seo/seo"

// Solo corre en las rutas de `public/_routes.json`; el resto son archivos estáticos.
type Contexto = {
  request: Request
  env: { VITE_API_URL?: string; ASSETS: { fetch: (url: URL) => Promise<Response> } }
}

/** La dirección de prueba de Pages muestra lo mismo que el dominio: Google debe quedarse con el dominio. */
const origenDe = (url: URL) => (/(^|\.)dime-legends\.pages\.dev$/.test(url.hostname) ? DOMINIO : url.origin)

/**
 * Otra dirección de Pages, con su propia base: sus torneos no existen en el dominio.
 * Las páginas fijas apuntan al dominio y las demás quedan fuera de Google para no competir con él.
 */
const esCopia = (origen: string) => origen.endsWith(".pages.dev")

/** Devuelve `null` si la API dice que no existe. Si la API falla, lanza el error. */
const leer = async (api: string, ruta: string) => {
  const opciones = { signal: AbortSignal.timeout(3000), cf: { cacheTtlByStatus: { "200-299": 60, "400-599": 0 }, cacheEverything: true } }
  const respuesta = await fetch(`${api}${ruta}`, opciones as RequestInit)
  if (respuesta.status === 404 || respuesta.status === 400) return null
  if (!respuesta.ok) throw new Error(`API ${respuesta.status}`)
  return ((await respuesta.json()) as { data: any }).data ?? null
}

const seoDe = async (ruta: string, origen: string, api: string): Promise<Seo | null> => {
  const [, tipo, id] = ruta.match(/^\/(torneo|equipo|organizador)\/([^/]+)$/) ?? []
  if (!tipo) return seoFijo(ruta, origen)
  const base = { torneo: "/tournament", equipo: "/team", organizador: "/page" }[tipo]
  const datos = await leer(api, `${base}/${encodeURIComponent(decodeURIComponent(id))}`)
  if (!datos) return null
  return tipo === "torneo" ? seoTorneo(datos, origen) : seoPagina(datos, origen, tipo as "equipo" | "organizador")
}

const mapa = async (origen: string, api: string) => {
  const lista = async (ruta: string): Promise<any[]> => {
    const datos = await leer(api, ruta)
    return Array.isArray(datos) ? datos : (datos?.items ?? [])
  }
  const [torneos, paginas] = await Promise.all([lista("/tournament/list"), lista("/page")])
  return sitemap(origen, [
    ...RUTAS_FIJAS.map((ruta) => ({ ruta })),
    ...torneos.map((torneo) => ({ ruta: `/torneo/${torneo._id}` })),
    ...paginas.map((pagina) => ({ ruta: `/organizador/${pagina._id}` })),
  ])
}

export const onRequestGet = async ({ request, env }: Contexto) => {
  const url = new URL(request.url)
  const origen = origenDe(url)
  const api = (env.VITE_API_URL ?? "").replace(/\/$/, "")
  const ruta = url.pathname.replace(/\/+$/, "") || "/"
  const copia = esCopia(origen)

  if (ruta === "/robots.txt") {
    const texto = `User-agent: *\nDisallow: /admin\nDisallow: /obs/\nDisallow: /invitacion/\nDisallow: /equipo/unirse/\n\nSitemap: ${copia ? DOMINIO : origen}/sitemap.xml\n`
    return new Response(texto, { headers: { "content-type": "text/plain; charset=utf-8" } })
  }

  if (ruta === "/sitemap.xml") {
    if (copia) return Response.redirect(`${DOMINIO}/sitemap.xml`, 301)
    try {
      return new Response(await mapa(origen, api), {
        headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" },
      })
    } catch {
      return new Response("No disponible", { status: 503, headers: { "retry-after": "300" } })
    }
  }

  const pagina = await env.ASSETS.fetch(new URL("/", url))
  if (!pagina.ok) return pagina
  const html = await pagina.text()
  const headers = new Headers(pagina.headers)
  for (const nombre of ["etag", "content-length", "content-encoding"]) headers.delete(nombre)

  try {
    const encontrado = await seoDe(ruta, origen, api)
    const seo = encontrado ?? seoNoEncontrado(origen)
    const canonica = (copia ? DOMINIO : origen) + ruta
    if (copia && !RUTAS_FIJAS.includes(ruta)) seo.noIndexar = true
    return new Response(ponerSeo(html, seo, origen + ruta, canonica), { status: encontrado ? 200 : 404, headers })
  } catch {
    // La API no respondió: la web se abre igual, con las etiquetas generales.
    return new Response(html, { headers })
  }
}

export const onRequestHead = async (contexto: Contexto) => {
  const respuesta = await onRequestGet(contexto)
  return new Response(null, respuesta)
}
