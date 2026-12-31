import { useEffect, useRef, useState } from "react"
import { ErrorMessage, FieldArray, useField } from "formik"
import { Plus, Trash2 } from "lucide-react"
import * as Yup from "yup"
import type { SponsorDraft } from "@/app/api/tournament/tournament"
import type { TournamentOne } from "@/app/api/tournament/tournament.types"
import FormSection from "@/components/admin/FormSection"
import CustomInput from "@/components/form/CustomInput"
import { Button } from "@/components/ui/button"

const LIMIT = 12

export const sponsorsSchema = Yup.array().max(LIMIT).of(Yup.object({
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
}))

function SponsorImage({ sponsor, prefix }: { sponsor: SponsorDraft; prefix: string }) {
  const [, , { setValue }] = useField<File | undefined>(prefix + ".file")
  const [preview, setPreview] = useState("")
  useEffect(() => {
    if (!sponsor.file) return
    const url = URL.createObjectURL(sponsor.file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [sponsor.file])
  const src = sponsor.file ? preview : sponsor.logoUrl

  return (
    <div className="flex items-center gap-3">
      {src && <img className="h-16 w-24 rounded-md bg-admin-row object-contain p-1" src={src} alt="" />}
      <label className="min-w-0 flex-1 text-sm text-admin-text">
        Logo o imagen *
        <input
          type="file"
          name={prefix + ".logoUrl"}
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="mt-1 block w-full text-xs text-admin-muted file:mr-2 file:cursor-pointer file:rounded-md file:border file:border-admin-border file:bg-admin-row file:px-3 file:py-2 file:text-sm file:text-admin-text"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) setValue(file)
          }}
        />
        <ErrorMessage name={prefix + ".logoUrl"} component="span" className="text-[13px] text-admin-danger" />
      </label>
    </div>
  )
}

export default function TournamentSponsors({ legacy }: { legacy: TournamentOne["legacySponsors"] }) {
  const [{ value: sponsors }, , { setValue }] = useField<SponsorDraft[] | undefined>("sponsors")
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
            {({ push, remove }) => (
              <div className="space-y-4">
                {(sponsors ?? []).map((sponsor, index) => {
                  const prefix = "sponsors." + index
                  return (
                    <fieldset key={sponsor.id} className="min-w-0 space-y-4 rounded-lg border border-admin-border bg-admin-surface p-4">
                      <legend className="px-2 text-sm font-medium">Patrocinador {index + 1}</legend>
                      <SponsorImage sponsor={sponsor} prefix={prefix} />
                      <CustomInput label="Nombre" name={prefix + ".name"} variant="dark" required />
                      <CustomInput label="Enlace (opcional)" name={prefix + ".url"} variant="dark" placeholder="https://..." />
                      <CustomInput label="Mensaje del marcador (opcional)" name={prefix + ".message"} variant="dark" placeholder="Conoce nuestras novedades" />
                      <Button type="button" size="sm" variant="ghost" className="text-admin-danger" onClick={() => remove(index)}>
                        <Trash2 /> Quitar patrocinador
                      </Button>
                    </fieldset>
                  )
                })}
                <Button type="button" variant="outline" disabled={(sponsors?.length ?? 0) >= LIMIT}
                  onClick={() => push({ id: crypto.randomUUID(), name: "", logoUrl: "", url: "", message: "" })}>
                  <Plus /> Añadir patrocinador
                </Button>
              </div>
            )}
          </FieldArray>
        )}
      </FormSection>
    </div>
  )
}
