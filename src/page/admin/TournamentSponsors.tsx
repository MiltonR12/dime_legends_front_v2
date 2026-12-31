import { useEffect, useRef, useState } from "react"
import { ErrorMessage, FieldArray, Formik, useField, useFormikContext } from "formik"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import { cn } from "@/lib/utils"
import { useDropzone } from "react-dropzone"
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react"
import * as Yup from "yup"
import type { SponsorDraft } from "@/app/api/tournament/tournament"
import type { TournamentOne } from "@/app/api/tournament/tournament.types"
import FormSection from "@/components/admin/FormSection"
import CustomInput from "@/components/form/CustomInput"
import { Button } from "@/components/ui/button"

const LIMIT = 12

const sponsorSchema = Yup.object({
  name: Yup.string().trim().required("Escribe el nombre").max(40, "Usa hasta 40 caracteres"),
  logoUrl: Yup.string().test("image", "Elige un logo o imagen", function (value) {
    return Boolean(value || this.parent.file)
  }),
  url: Yup.string().trim().max(500, "Usa hasta 500 caracteres").test("http", "Usa una URL con https:// o http://", (value) => {
    if (!value) return true
    try {
      return /^https?:\/\//i.test(value) && Boolean(new URL(value).hostname)
    } catch {
      return false
    }
  }),
  message: Yup.string().trim().max(100, "Usa hasta 100 caracteres"),
})

export const sponsorsSchema = Yup.array().max(LIMIT).of(sponsorSchema)

function SponsorLogo({ sponsor, className }: { sponsor: SponsorDraft; className: string }) {
  const [preview, setPreview] = useState("")
  useEffect(() => {
    if (!sponsor.file) return
    const url = URL.createObjectURL(sponsor.file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [sponsor.file])
  const src = sponsor.file ? preview : sponsor.logoUrl
  return src ? <img className={className} src={src} alt="" /> : <ImagePlus className="size-6 text-admin-muted" />
}

function SponsorImage() {
  const { values, setFieldValue } = useFormikContext<SponsorDraft>()
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [], "image/gif": [] },
    multiple: false,
    maxSize: 8 * 1024 * 1024,
    onDropAccepted: ([file]) => setFieldValue("file", file),
  })
  const hasLogo = Boolean(values.file || values.logoUrl)

  return (
    <div className="space-y-1.5 text-sm">
      <p>Logo o imagen *</p>
      <div {...getRootProps({ role: "button", "aria-label": "Elegir logo o imagen" })}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed border-admin-border-strong bg-admin-surface p-4 text-center transition-colors hover:border-admin-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent",
          isDragActive && "border-admin-accent bg-admin-row",
        )}>
        <input {...getInputProps()} />
        <SponsorLogo sponsor={values} className="h-16 w-full object-contain" />
        <span className="font-medium text-admin-accent-text">
          {isDragActive ? "Suelta la imagen aquí" : hasLogo ? "Cambiar imagen" : "Arrastra una imagen o haz clic para elegirla"}
        </span>
        <span className="text-xs text-admin-muted">PNG, JPG, WEBP o GIF · Hasta 8 MB</span>
      </div>
      {fileRejections.length ? (
        <p role="alert" className="text-admin-danger">Elige una sola imagen de los formatos indicados de hasta 8 MB.</p>
      ) : <ErrorMessage name="logoUrl" component="p" className="text-admin-danger" />}
    </div>
  )
}

export default function TournamentSponsors({ legacy }: { legacy: TournamentOne["legacySponsors"] }) {
  const [{ value: sponsors }, , { setValue }] = useField<SponsorDraft[] | undefined>("sponsors")
  const [editor, setEditor] = useState<{ index?: number; sponsor: SponsorDraft } | null>(null)
  const previous = legacy?.filter((item) => item.logoUrl || item.name.trim()) ?? []
  const section = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (window.location.hash === "#patrocinadores") section.current?.scrollIntoView()
  }, [])

  return (
    <div id="patrocinadores" ref={section} className="scroll-mt-6 border-t border-admin-border pt-6">
      <FormSection title="Patrocinadores" description="Al guardar, aparecerán debajo de los organizadores en la página del torneo y también en la transmisión.">
        {!sponsors && previous.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm">Ya hay patrocinadores en OBS. Puedes recuperar sus logos, nombres y mensajes para revisarlos antes de publicar.</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => setValue(previous.map((item) => ({ ...item, url: "", message: item.message ?? "" })))}>
                Usar patrocinadores de OBS
              </Button>
              <Button type="button" variant="ghost" onClick={() => setValue([])}>Empezar con la lista vacía</Button>
            </div>
          </div>
        ) : (
          <FieldArray name="sponsors">
            {({ push, replace, remove }) => (
              <div className="space-y-3">
                {sponsors?.map((sponsor, index) => (
                  <div key={sponsor.id} className="flex items-center gap-2 rounded-lg border border-admin-border bg-admin-surface p-2 sm:gap-3">
                    <SponsorLogo sponsor={sponsor} className="h-12 w-16 rounded-md bg-admin-row object-contain p-1" />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="truncate font-medium">{sponsor.name || "Patrocinador " + (index + 1)}</p>
                      <p className="truncate text-admin-muted">{sponsor.url || sponsor.message}</p>
                      {!sponsorSchema.isValidSync(sponsor) && <p className="text-admin-danger">Revisa los datos antes de guardar.</p>}
                    </div>
                    <Button type="button" size="icon" variant="ghost" aria-label={"Editar patrocinador " + sponsor.name}
                      onClick={() => setEditor({ index, sponsor })}>
                      <Pencil />
                    </Button>
                    <Button type="button" size="icon" variant="ghost" aria-label={"Quitar patrocinador " + sponsor.name}
                      className="hover:text-admin-danger" onClick={() => remove(index)}>
                      <Trash2 />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" disabled={(sponsors?.length ?? 0) >= LIMIT}
                  onClick={() => setEditor({ sponsor: { id: crypto.randomUUID(), name: "", logoUrl: "", url: "", message: "" } })}>
                  <Plus /> Añadir patrocinador
                </Button>
                <FormPanel kind="dialog" open={!!editor} onOpenChange={(open) => { if (!open) setEditor(null) }}
                  title={editor?.index === undefined ? "Añadir patrocinador" : "Editar patrocinador"}
                  description="Los cambios se publican al guardar el torneo.">
                  {editor && (
                    <Formik initialValues={editor.sponsor} validationSchema={sponsorSchema}
                      onSubmit={(values) => {
                        if (editor.index === undefined) push(values)
                        else replace(editor.index, values)
                        setEditor(null)
                      }}>
                      <PanelForm submitLabel={editor.index === undefined ? "Añadir" : "Aplicar cambios"}>
                        <SponsorImage />
                        <CustomInput label="Nombre" name="name" variant="dark" required />
                        <CustomInput label="Enlace (opcional)" name="url" variant="dark" placeholder="https://..." />
                        <CustomInput label="Mensaje del marcador (opcional)" name="message" variant="dark" placeholder="Conoce nuestras novedades" />
                      </PanelForm>
                    </Formik>
                  )}
                </FormPanel>
              </div>
            )}
          </FieldArray>
        )}
      </FormSection>
    </div>
  )
}
