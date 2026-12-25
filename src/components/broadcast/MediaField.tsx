import { useRef, useState } from "react"
import { ImagePlus, Loader2 } from "lucide-react"
import { uploadFile } from "@/app/api/upload/uploadApi"
import { isVideoUrl } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const IMAGES = "image/jpeg,image/png,image/webp,image/gif"

type Props = {
  url: string
  /** Qué se sube, en minúscula: "fondo", "logo". */
  label: string
  hint?: string
  video?: boolean
  className?: string
  onChange: (url: string) => void
}

/** Imagen (o video) de la transmisión: vista previa, subir y quitar. */
function MediaField({ url, label, hint, video = false, className, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const upload = async (file: File) => {
    setBusy(true)
    try {
      onChange(await uploadFile(file, "broadcast", { video }))
    } catch {
      // `uploadFile` y el cliente de red ya mostraron el motivo.
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-4", className)}>
      <div className="grid h-20 w-36 shrink-0 place-items-center overflow-hidden rounded-md border border-admin-border bg-admin-input">
        {!url ? (
          <ImagePlus className="h-5 w-5 text-admin-muted" aria-hidden />
        ) : isVideoUrl(url) ? (
          <video src={url} muted loop autoPlay playsInline className="h-full w-full object-cover" />
        ) : (
          <img src={url} alt="" className="h-full w-full object-contain" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
            {busy && <Loader2 className="animate-spin" />}
            {busy ? "Subiendo" : url ? `Cambiar ${label}` : `Subir ${label}`}
          </Button>
          {url && (
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => onChange("")}>
              Quitar
            </Button>
          )}
        </div>
        {hint && <p className="text-[13px] leading-5 text-admin-muted">{hint}</p>}
      </div>
      <input
        ref={input}
        type="file"
        aria-label={`Subir ${label}`}
        accept={video ? `${IMAGES},video/mp4,video/webm` : IMAGES}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (file) void upload(file)
        }}
      />
    </div>
  )
}

export default MediaField
