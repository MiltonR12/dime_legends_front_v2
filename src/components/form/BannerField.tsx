import { useField } from "formik"
import { useDropzone } from "react-dropzone"
import { ImagePlus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useFilePreview } from "../input/useFilePreview"

type Props = {
  name: string
  label?: string
  className?: string
}

/** Imagen ancha: portada o banner. Se puede arrastrar un archivo encima. */
function BannerField({ name, label = "Portada", className }: Props) {
  const [{ value }, , { setValue }] = useField<File | string | null>(name)
  const src = useFilePreview(value)
  const { getInputProps, getRootProps, open, isDragActive } = useDropzone({
    maxFiles: 1,
    noClick: true,
    noKeyboard: true,
    onDropAccepted: (files) => setValue(files[0]),
    accept: {
      "image/png": [".png", ".jpeg", ".jpg"],
    },
  })

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative h-40 overflow-hidden rounded-lg border border-admin-border-strong bg-admin-input",
        !src && "border-dashed",
        isDragActive && "border-admin-accent bg-admin-accent/10",
        className
      )}
    >
      <input {...getInputProps()} aria-label={label} />
      {src ? (
        <>
          <img src={src} alt="" className="h-full w-full object-cover" />
          <div className="absolute right-2 top-2 flex gap-1.5">
            <Button type="button" variant="secondary" size="sm" onClick={open}>
              Cambiar
            </Button>
            <Button type="button" variant="secondary" size="icon-sm" aria-label={`Quitar ${label.toLowerCase()}`} onClick={() => setValue(null)}>
              <Trash2 />
            </Button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={open}
          className="flex h-full w-full flex-col items-center justify-center gap-1 text-admin-muted transition-colors duration-150 hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-accent"
        >
          <ImagePlus className="mb-1 h-5 w-5" />
          <span className="text-sm font-medium">{label}</span>
          <span className="text-[13px]">Arrastra una imagen o haz clic. PNG o JPG.</span>
        </button>
      )}
    </div>
  )
}

export default BannerField
