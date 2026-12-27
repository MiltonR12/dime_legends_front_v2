type Item = {
  box: HTMLElement
  text: HTMLElement
  size: number
  lines: number
  /** Alto que no puede pasar, en px. */
  height: number
  /** Tamaño actual, y ancho con el que quedó la caja. */
  now: number
  width: number
}

/** Hasta dónde se achica un texto antes de cortarlo. */
const LEAST = 0.4

const items = new Map<Element, Item>()
const waiting = new Set<Item>()
let scheduled = false

const write = (item: Item, now: number) => {
  item.now = now
  item.text.style.setProperty("--s", String(now))
}

/** Tamaño que toca probar ahora. 0: ya entra. -1: no entra ni en el más chico. */
const nextSize = ({ box, text, size, lines, height, now }: Item) => {
  // En una fila compartida la caja también cambia a medida que se achican los textos.
  const width = box.clientWidth
  if (lines > 1) {
    const over =
      text.scrollWidth > width + 1 ||
      text.offsetHeight > Math.min(height, parseFloat(getComputedStyle(text).fontSize) * (lines * 1.06 + 0.3))
    return !over ? 0 : now > size * LEAST ? now - 2 : -1
  }
  const long = text.scrollWidth
  if (long <= width) return 0
  if (now <= size * LEAST) return -1
  // El ancho no baja parejo con el tamaño: tras la primera cuenta a veces falta un punto más.
  return now === size ? Math.min(size - 1, Math.max(size * LEAST, Math.floor((size * width) / long))) : now - 1
}

/**
 * Ajusta todos los textos pendientes a la vez. Leer un ancho después de cambiar un tamaño obliga
 * al navegador a recalcular la página: por eso primero se escribe todo y luego se lee todo.
 */
const flush = () => {
  scheduled = false
  let open = [...waiting].filter((item) => item.box.isConnected)
  waiting.clear()
  for (const item of open) {
    write(item, item.size)
    item.text.style.textOverflow = "clip"
    item.text.style.overflowWrap = ""
  }
  const fitted = open
  while (open.length) {
    const sizes = open.map(nextSize)
    const again: Item[] = []
    open.forEach((item, index) => {
      const next = sizes[index]
      if (next > 0) {
        write(item, next)
        again.push(item)
      } else if (next < 0) {
        // Último recurso: una palabra muy larga pasa al otro renglón o termina en puntos suspensivos.
        if (item.lines > 1) item.text.style.overflowWrap = "anywhere"
        else item.text.style.textOverflow = "ellipsis"
      }
    })
    open = again
  }
  for (const item of fitted) item.width = item.box.clientWidth
}

const schedule = (item: Item) => {
  waiting.add(item)
  if (scheduled) return
  scheduled = true
  // Corre antes de que se pinte, cuando ya se montaron todos los textos de la pantalla.
  queueMicrotask(flush)
}

let watcher: ResizeObserver | null = null

const start = () => {
  // La caja puede cambiar sola, por ejemplo al aparecer el panel del MVP.
  watcher = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const item = items.get(target)
      if (item && item.box.clientWidth !== item.width) waiting.add(item)
    }
    if (waiting.size) flush()
  })
  // La letra puede llegar después: su ancho cambia.
  document.fonts.addEventListener("loadingdone", () => {
    items.forEach((item) => waiting.add(item))
    if (waiting.size) flush()
  })
}

/** Achica el texto hasta que entre en su caja y lo mantiene así. Devuelve cómo dejar de hacerlo. */
export function keepFitted(box: HTMLElement, text: HTMLElement, size: number, lines: number, height: number) {
  if (!watcher) start()
  const item: Item = { box, text, size, lines, height, now: size, width: -1 }
  items.set(box, item)
  schedule(item)
  watcher?.observe(box)
  return () => {
    if (items.get(box) === item) items.delete(box)
    waiting.delete(item)
    watcher?.unobserve(box)
  }
}
