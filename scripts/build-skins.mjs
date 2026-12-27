/**
 * Junta la parte de arriba de todas las skins en una sola imagen, para reconocer los picks del draft.
 * Fuente: https://mlbbdex.com (API pública, pide citarla). Los dibujos son de Moonton.
 *
 * Necesita sharp, que no es parte del proyecto: instálalo en otra carpeta y pasa la ruta.
 * Uso: node scripts/build-skins.mjs <carpeta con node_modules/sharp> [carpeta de descargas]
 * Si cambian las skins, usa otra carpeta de salida (skins-v2) y actualiza `SKINS` en src/ia/skins.ts.
 */
import { existsSync } from "node:fs"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const [, , tools, downloads = "skins-descargadas"] = process.argv
if (!tools) throw new Error("Falta la carpeta donde está instalado sharp.")
const sharp = createRequire(path.resolve(tools, "x.js"))("sharp")

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/heroes/skins-v1")
const TILE = 56
const COLUMNS = 33

const sitemap = await (await fetch("https://mlbbdex.com/sitemap-images.xml")).text()
const urls = [...new Set(sitemap.match(/https:\/\/mlbbdex\.com\/visuels\/heros\/[^<"]+\/skins\/[^<"]+/g))].sort()
await mkdir(downloads, { recursive: true })
await mkdir(OUT, { recursive: true })

const tiles = []
let next = 0
// Pocas a la vez: la API es gratis y pide usarla con medida.
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (next < urls.length) {
      const at = next++
      const parts = urls[at].split("/")
      const slug = parts.at(-3)
      const file = path.join(downloads, `${slug}__${parts.at(-1)}`)
      try {
        if (!existsSync(file)) {
          const response = await fetch(urls[at], { signal: AbortSignal.timeout(20000) })
          if (!response.ok) throw new Error(String(response.status))
          await writeFile(file, Buffer.from(await response.arrayBuffer()))
        }
        const { width, height } = await sharp(await readFile(file)).metadata()
        const side = Math.min(width, height)
        const input = await sharp(await readFile(file)).extract({ left: Math.floor((width - side) / 2), top: 0, width: side, height: side }).resize(TILE, TILE).flatten({ background: "#101828" }).png().toBuffer()
        tiles[at] = { slug, input }
      } catch (error) {
        console.warn("Sin imagen:", urls[at], error.message)
      }
    }
  }),
)

const list = tiles.filter(Boolean)
await sharp({ create: { width: COLUMNS * TILE, height: Math.ceil(list.length / COLUMNS) * TILE, channels: 3, background: "#101828" } })
  .composite(list.map(({ input }, at) => ({ input, left: (at % COLUMNS) * TILE, top: Math.floor(at / COLUMNS) * TILE })))
  .webp({ quality: 82 })
  .toFile(path.join(OUT, "skins.webp"))
await writeFile(path.join(OUT, "skins.json"), JSON.stringify({ tile: TILE, columns: COLUMNS, slugs: list.map(({ slug }) => slug) }))
console.log(`${list.length} skins de ${new Set(list.map(({ slug }) => slug)).size} personajes`)
