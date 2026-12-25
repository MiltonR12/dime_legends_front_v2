import { useField } from "formik"
import { useDropzone } from "react-dropzone"
import { ImagePlus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useFieldError } from "./FieldShell"
import { useFilePreview } from "./useFilePreview"

type Props = {
  name: string
  label?: string
}

const MAX_BYTES = 5 * 1024 * 1024

function UploadPhoto({ name, label = "Imagen" }: Props) {
  const [{ value }, , { setValue, setError }] = useField<File | null>(name)
  const error = useFieldError(name)
  const src = useFilePreview(value)
  const { getInputProps, getRootProps, open, isDragActive, fileRejections } = useDropzone({
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpeg", ".jpg"],
      "image/webp": [".webp"],
    },
    maxSize: MAX_BYTES,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDropAccepted: (files) => {
      setError(undefined)
      setValue(files[0])
    },
  })
  const problem = fileRejections.length > 0 ? "Usa una imagen PNG, JPG o WEBP de hasta 5 MB." : error

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-medium leading-5 text-admin-text">{label}</p>
      <div
        {...getRootProps()}
        className={cn(
          "flex items-center gap-4 rounded-lg border border-admin-border-strong bg-admin-input p-3 transition-colors duration-150",
          !src && "border-dashed",
          isDragActive && "border-admin-accent bg-admin-accent/10",
          problem && "border-admin-danger"
        )}
      >
        <input {...getInputProps()} aria-label={label} />
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-md bg-admin-surface text-admin-muted">
          {src ? <img src={src} alt="" className="h-full w-full object-contain" /> : <ImagePlus className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-admin-text">
            {value?.name ?? (isDragActive ? "Suelta la imagen" : "Arrastra una imagen aquí")}
          </p>
          <p className="text-[13px] text-admin-muted">
            {value ? `${(value.size / 1024 / 1024).toFixed(2)} MB` : "PNG, JPG o WEBP, hasta 5 MB"}
          </p>
          <div className="mt-2 flex gap-1">
            <Button type="button" variant="outline" size="sm" onClick={open}>
              {value ? "Cambiar" : "Elegir archivo"}
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="icon-sm" aria-label={`Quitar ${label.toLowerCase()}`} onClick={() => setValue(null)}>
                <Trash2 />
              </Button>
            )}
          </div>
        </div>
      </div>
      {problem && (
        <p role="alert" className="text-[13px] leading-5 text-admin-danger">
          {problem}
        </p>
      )}
    </div>
  )
}

export default UploadPhoto
