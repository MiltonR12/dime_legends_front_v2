import { useField } from "formik"
import { useDropzone } from "react-dropzone"
import { ImagePlus, X } from "lucide-react"
import FieldShell from "@/components/input/FieldShell"
import { useFilePreview } from "@/components/input/useFilePreview"
import { CustomToast } from "@/lib/handleToast"
import { cn } from "@/lib/utils"

const MAX = 5
const MAX_BYTES = 8 * 1024 * 1024

function Shot({ file, index, onRemove }: { file: File; index: number; onRemove: () => void }) {
  const src = useFilePreview(file)
  return (
    <li className="relative h-16 w-28 overflow-hidden rounded-md border border-admin-border bg-admin-input">
      {src && <img src={src} alt={`Captura ${index + 1}`} className="h-full w-full object-cover" />}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar captura ${index + 1}`}
        className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded bg-admin-bg/85 text-admin-text hover:bg-admin-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </li>
  )
}

function ShotsField({ name, required }: { name: string; required: boolean }) {
  const [{ value }, , { setValue }] = useField<File[]>(name)
  const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
    accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] },
    maxSize: MAX_BYTES,
    noClick: true,
    noKeyboard: true,
    onDrop: (files, rejected) => {
      if (rejected.length > 0) CustomToast.error("Usa imágenes JPG, PNG o WEBP de hasta 8 MB")
      if (value.length + files.length > MAX) CustomToast.error(`Puedes subir hasta ${MAX} capturas`)
      if (files.length > 0) setValue([...value, ...files].slice(0, MAX))
    },
  })

  return (
    <FieldShell name={name} label="Capturas" required={required} hint="La pantalla final de cada partida, donde se vea quién ganó.">
      <div {...getRootProps()} className={cn("rounded-lg border border-dashed border-admin-border-strong p-3", isDragActive && "border-admin-accent bg-admin-accent/10")}>
        <input {...getInputProps()} aria-label="Capturas del resultado" />
        <ul className="flex flex-wrap gap-2">
          {value.map((file, index) => (
            <Shot
              key={`${file.name}-${file.lastModified}-${index}`}
              file={file}
              index={index}
              onRemove={() => setValue(value.filter((_, at) => at !== index))}
            />
          ))}
          {value.length < MAX && (
            <li>
              <button
                id={name}
                type="button"
                onClick={open}
                className="flex h-16 items-center gap-2 rounded-md bg-admin-row px-4 text-sm font-medium text-admin-text transition-colors duration-150 hover:bg-admin-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
              >
                <ImagePlus className="h-4 w-4" /> {value.length ? "Añadir otra" : "Elegir capturas"}
              </button>
            </li>
          )}
        </ul>
      </div>
    </FieldShell>
  )
}

export default ShotsField
