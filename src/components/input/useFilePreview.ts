import { useEffect, useState } from "react"

/** Vista previa de un archivo elegido o de una imagen ya guardada. Libera la memoria al cambiar. */
export function useFilePreview(value: File | string | null | undefined) {
  const [src, setSrc] = useState<string>()

  useEffect(() => {
    if (!(value instanceof File)) {
      setSrc(value || undefined)
      return
    }
    const url = URL.createObjectURL(value)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  return src
}
