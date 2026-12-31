import { useEffect, useRef, useState } from "react"
import { ErrorMessage, Formik, useFormikContext } from "formik"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import { cn } from "@/lib/utils"
import { useDropzone } from "react-dropzone"
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react"
import * as Yup from "yup"
import type { SponsorDraft } from "@/app/api/tournament/tournament"
import type { TournamentOne } from "@/app/api/tournament/tournament.types"
import { useUpdateTournament } from "@/hooks/tournament"
import { CustomToast } from "@/lib/handleToast"
import ModalDelete from "@/components/modals/ModalDelete"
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

export default function TournamentSponsors({ tournament }: { tournament: TournamentOne }) {
  const { mutateAsync: update, isPending } = useUpdateTournament()
  const [imported, setImported] = useState<SponsorDraft[]>()
  const [removing, setRemoving] = useState<number>()
  const sponsors = imported ?? tournament.sponsors ?? []
  const previous = tournament.legacySponsors?.filter((item) => item.logoUrl || item.name.trim()) ?? []
  const [editor, setEditor] = useState<{ index?: number; sponsor: SponsorDraft } | null>(null)

  async function publish(next: SponsorDraft[]) {
    try {
      const saved = await update({ _id: tournament._id, sponsors: next })
      if (!saved?.sponsors || saved.sponsors.length !== next.length ||
          next.some((item, i) => saved.sponsors?.[i]?.id !== item.id || !saved.sponsors[i].logoUrl)) {
        CustomToast.error("No se pudo confirmar la publicación. Vuelve a intentarlo.")
        return
      }
      setImported(undefined)
      setEditor(null)
      setRemoving(undefined)
      CustomToast.success("Patrocinadores actualizados en el torneo y la transmisión")
    } catch {
      CustomToast.error("No se pudieron guardar los patrocinadores. Vuelve a intentarlo.")
    }
  }

  async function saveSponsor(values: SponsorDraft) {
    if (!editor) return
    const next = [...sponsors]
    next[editor.index ?? next.length] = values
    if (!imported) return publish(next)
    setImported(next)
    setEditor(null)
  }

  const section = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (window.location.hash === "#patrocinadores") section.current?.scrollIntoView()
  }, [])

  return (
    <div id="patrocinadores" ref={section} className="scroll-mt-6 border-t border-admin-border pt-6">
      <FormSection title="Patrocinadores" description="Aparecen debajo de los organizadores en la página del torneo y en la transmisión. Se guardan por separado.">
        {!tournament.sponsors && !imported && previous.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm">Ya hay patrocinadores en OBS. Puedes recuperar sus logos, nombres y mensajes para revisarlos antes de publicar.</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => setImported(previous.map((item) => ({ ...item, url: "", message: item.message ?? "" })))}>
                Usar patrocinadores de OBS
              </Button>
              <Button type="button" variant="ghost" onClick={() => setImported([])}>Empezar con la lista vacía</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {imported && (
              <div className="flex flex-wrap items-center gap-2">
                <p className="w-full text-sm text-admin-muted">Revisa la lista de OBS antes de publicarla.</p>
                <Button type="button" disabled={isPending || !imported.every((s) => sponsorSchema.isValidSync(s))}
                  onClick={() => publish(imported)}>Publicar lista</Button>
                <Button type="button" variant="ghost" disabled={isPending} onClick={() => setImported(undefined)}>Cancelar</Button>
              </div>
            )}
            {sponsors.map((sponsor, index) => (
              <div key={sponsor.id} className="flex items-center gap-2 rounded-lg border border-admin-border bg-admin-surface p-2 sm:gap-3">
                <SponsorLogo sponsor={sponsor} className="h-12 w-16 rounded-md bg-admin-row object-contain p-1" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium">{sponsor.name || "Patrocinador " + (index + 1)}</p>
                  <p className="truncate text-admin-muted">{sponsor.url || sponsor.message}</p>
                  {!sponsorSchema.isValidSync(sponsor) && <p className="text-admin-danger">Revisa los datos antes de guardar.</p>}
                </div>
                <Button type="button" size="icon" variant="ghost" aria-label={"Editar patrocinador " + sponsor.name}
                  disabled={isPending} onClick={() => setEditor({ index, sponsor })}>
                  <Pencil />
                </Button>
                <Button type="button" size="icon" variant="ghost" aria-label={"Quitar patrocinador " + sponsor.name}
                  className="hover:text-admin-danger" disabled={isPending} onClick={() => imported ? setImported(imported.filter((_, i) => i !== index)) : setRemoving(index)}>
                  <Trash2 />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" disabled={isPending || sponsors.length >= LIMIT}
              onClick={() => setEditor({ sponsor: { id: crypto.randomUUID(), name: "", logoUrl: "", url: "", message: "" } })}>
              <Plus /> Añadir patrocinador
            </Button>
            <FormPanel kind="dialog" open={!!editor} onOpenChange={(open) => { if (!open && !isPending) setEditor(null) }}
              title={editor?.index === undefined ? "Añadir patrocinador" : "Editar patrocinador"}
              description={imported ? "Revisa y publica la lista al terminar." : "Se publicará en la página del torneo y en la transmisión."}>
              {editor && (
                <Formik initialValues={editor.sponsor} validationSchema={sponsorSchema}
                  onSubmit={saveSponsor}>
                  <PanelForm submitLabel={imported ? "Aplicar a la lista" : "Guardar y publicar"}>
                    <SponsorImage />
                    <CustomInput label="Nombre" name="name" variant="dark" required />
                    <CustomInput label="Enlace (opcional)" name="url" variant="dark" placeholder="https://..." />
                    <CustomInput label="Mensaje del marcador (opcional)" name="message" variant="dark" placeholder="Conoce nuestras novedades" />
                  </PanelForm>
                </Formik>
              )}
            </FormPanel>
            <ModalDelete
              isOpen={removing !== undefined}
              title="Quitar patrocinador"
              description={`Se quitará a ${sponsors[removing ?? 0]?.name} de la página del torneo y de la transmisión.`}
              confirmLabel="Quitar"
              pending={isPending}
              onClose={() => setRemoving(undefined)}
              onSuccess={() => publish(sponsors.filter((_, i) => i !== removing))}
            />
          </div>
        )}
      </FormSection>
    </div>
  )
}
