type Options = {
  /** Peso al que se intenta llegar. */
  targetBytes?: number
  /** Lado más largo de la imagen final, en píxeles. */
  maxSide?: number
  /** Conserva la transparencia (logos): prueba WEBP antes que JPG. */
  keepAlpha?: boolean
}

/** WhatsApp no muestra la vista previa si la imagen pesa mucho; se deja margen. */
const TARGET_BYTES = 500 * 1024
const MAX_SIDE = 1600
const QUALITIES = [0.85, 0.75, 0.65, 0.5]

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))

/** Prueba calidades de mayor a menor hasta llegar al peso buscado. */
const encode = async (canvas: HTMLCanvasElement, type: string, target: number) => {
  let best: Blob | null = null
  for (const quality of QUALITIES) {
    best = await toBlob(canvas, type, quality)
    // Safari antiguo no sabe hacer WEBP y devuelve PNG: entonces no sirve.
    if (!best || best.type !== type) return null
    if (best.size <= target) break
  }
  return best
}

/**
 * Reduce una foto pesada. Si ya es ligera y no es muy grande, es un GIF o no se puede leer, la devuelve igual.
 * Las fotos de celular pesan varios MB y por datos móviles no terminan de subir.
 */
export const compressImage = async (file: File, options: Options = {}): Promise<File> => {
  const target = options.targetBytes ?? TARGET_BYTES
  const maxSide = options.maxSide ?? MAX_SIDE
  if (file.type === "image/gif") return file
  try {
    const bitmap = await createImageBitmap(file)
    const longest = Math.max(bitmap.width, bitmap.height)
    if (file.size <= target && longest <= maxSide) {
      bitmap.close()
      return file
    }
    const scale = Math.min(1, maxSide / longest)
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext("2d")
    if (!context) {
      bitmap.close()
      return file
    }
    const base = file.name.replace(/\.\w+$/, "")

    if (options.keepAlpha) {
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const webp = await encode(canvas, "image/webp", target)
      if (webp && webp.size < file.size) {
        bitmap.close()
        return new File([webp], `${base}.webp`, { type: "image/webp" })
      }
      context.clearRect(0, 0, canvas.width, canvas.height)
    }

    // El JPG no tiene transparencia: el fondo toma el color de la web.
    context.fillStyle = "#07181D"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    const jpg = await encode(canvas, "image/jpeg", target)
    if (!jpg || jpg.size >= file.size) return file
    return new File([jpg], `${base}.jpg`, { type: "image/jpeg" })
  } catch {
    return file
  }
}
