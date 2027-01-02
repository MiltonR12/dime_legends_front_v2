import { useField } from "formik"
import { useDropzone } from "react-dropzone"
import { ImagePlus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { CustomToast } from "@/lib/handleToast"
import { useFieldError } from "./FieldShell"
import { useFilePreview } from "./useFilePreview"

type Props = {
  name: string
  label?: string
  hint?: string
  /** La forma con la que se verá: los equipos en cuadro, las páginas en círculo. */
  round?: boolean
}

function InputUploadImage({ name, label = "Logo", hint = "JPG, PNG o WEBP. Se recorta en cuadrado.", round = false }: Props) {
  const [{ value }, , { setValue }] = useField<File | string | null>(name)
  const error = useFieldError(name)
  const src = useFilePreview(value)
  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    // Los mismos formatos que acepta el servidor.
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "image/gif": [".gif"],
    },
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDropAccepted: (files) => setValue(files[0]),
    // Antes el archivo se ignoraba sin avisar (por ejemplo, HEIC del iPhone).
    onDropRejected: () => CustomToast.error("Imagen no soportada. Usa una imagen JPG, PNG o WEBP"),
  })

  return (
    <div {...getRootProps()} className="flex items-center gap-4">
      <input {...getInputProps()} aria-label={label} />
      <button
        type="button"
        onClick={open}
        aria-label={src ? `Cambiar ${label.toLowerCase()}` : `Subir ${label.toLowerCase()}`}
        className={cn(
          "grid h-20 w-20 shrink-0 place-items-center overflow-hidden border border-dashed border-admin-border-strong bg-admin-input text-admin-muted transition-colors duration-150 hover:border-admin-accent hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent",
          round ? "rounded-full" : "rounded-lg",
          src && "border-solid",
          isDragActive && "border-admin-accent bg-admin-accent/10",
          error && "border-admin-danger"
        )}
      >
        {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-5 w-5" />}
      </button>
      <div className="min-w-0">
        <p className="text-sm font-medium leading-5 text-admin-text">{label}</p>
        <p className={cn("text-[13px] leading-5", error ? "text-admin-danger" : "text-admin-muted")}>{error ?? hint}</p>
        <div className="mt-1.5 flex gap-1">
          <Button type="button" variant="outline" size="sm" onClick={open}>
            {src ? "Cambiar" : "Subir imagen"}
          </Button>
          {src && (
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Quitar ${label.toLowerCase()}`} onClick={() => setValue(null)}>
              <Trash2 />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default InputUploadImage
