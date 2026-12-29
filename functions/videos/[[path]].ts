type Contexto = { request: Request; env: { ASSETS: { fetch: (url: URL) => Promise<Response> } } }

/** Pages entrega los archivos enteros y Safari solo reproduce un video si se lo dan por partes. */
export const onRequest = async ({ request, env }: Contexto) => {
  const archivo = await env.ASSETS.fetch(new URL(request.url))
  if (!archivo.ok || !new URL(request.url).pathname.endsWith(".mp4")) return archivo

  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  })
  const [, desde, hasta] = request.headers.get("Range")?.match(/^bytes=(\d*)-(\d*)$/) ?? []
  if (!desde && !hasta) return new Response(archivo.body, { headers })

  const datos = await archivo.arrayBuffer()
  const total = datos.byteLength
  const inicio = desde ? Number(desde) : Math.max(0, total - Number(hasta))
  const fin = desde && hasta ? Math.min(Number(hasta), total - 1) : total - 1
  if (inicio > fin) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } })

  headers.set("Content-Range", `bytes ${inicio}-${fin}/${total}`)
  headers.set("Content-Length", String(fin - inicio + 1))
  return new Response(datos.slice(inicio, fin + 1), { status: 206, headers })
}
