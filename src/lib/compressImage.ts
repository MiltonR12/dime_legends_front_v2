/** WhatsApp no muestra la vista previa si la imagen pesa mucho; se deja margen. */
const TARGET_BYTES = 500 * 1024
const MAX_SIDE = 1600
const QUALITIES = [0.85, 0.75, 0.65, 0.5]

/** Reduce una foto pesada a JPG. Si ya es ligera, es un GIF o no se puede leer, la devuelve igual. */
export const compressImage = async (file: File): Promise<File> => {
  if (file.size <= TARGET_BYTES || file.type === "image/gif") return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext("2d")
    if (!context) return file
    // El JPG no tiene transparencia: el fondo toma el color de la web.
    context.fillStyle = "#07181D"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    let best: Blob | null = null
    for (const quality of QUALITIES) {
      best = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality))
      if (!best || best.size <= TARGET_BYTES) break
    }
    if (!best || best.size >= file.size) return file
    return new File([best], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" })
  } catch {
    return file
  }
}
