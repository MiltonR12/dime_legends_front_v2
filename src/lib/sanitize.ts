import DOMPurify from "dompurify"

/** Lo que puede llevar un texto con formato. Sin estilos, clases ni imágenes: no deben poder tapar la página. */
const ALLOWED = {
  ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "u", "s", "a", "h1", "h2", "h3", "h4", "ul", "ol", "li", "blockquote"],
  ALLOWED_ATTR: ["href", "start"],
}

// DOMPurify quita `target`: los enlaces se abren aparte para no perder la inscripción a medias.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.nodeName !== "A" || !node.hasAttribute("href")) return
  node.setAttribute("target", "_blank")
  node.setAttribute("rel", "noopener noreferrer nofollow")
})

const HTML_TAG = /<\/?(p|br|strong|b|em|i|u|s|a|h[1-6]|ul|ol|li|blockquote|div|span|img)(\s[^>]*)?\/?>/i

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => ENTITIES[char])

/** Direcciones web dentro de un texto, sin el punto o la coma que venga detrás. */
const URL_IN_TEXT = /(https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]])/g

/** Texto simple a HTML: cada línea es un párrafo, las vacías se conservan y las direcciones quedan como enlaces. */
export const plainToHtml = (text: string) =>
  text
    .trim()
    .split(/\r\n?|\n/)
    .map((line) => {
      const content = line
        .trim()
        .split(URL_IN_TEXT)
        .map((part, i) => (i % 2 ? `<a href="${escapeHtml(part)}">${escapeHtml(part)}</a>` : escapeHtml(part)))
        .join("")
      return `<p>${content}</p>`
    })
    .join("")

/** Texto del organizador listo para mostrar. Los de antes del editor están guardados como texto simple. */
export const richHtml = (text?: string | null) => {
  if (!text?.trim()) return ""
  return DOMPurify.sanitize(HTML_TAG.test(text) ? text : plainToHtml(text), ALLOWED)
}
