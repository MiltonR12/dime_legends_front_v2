import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { Form, Formik } from "formik"
import { Loader2 } from "lucide-react"
import { FaWhatsapp } from "react-icons/fa"
import type { MyTournament } from "@/app/api/tournament/tournament.types"
import FormSection from "@/components/admin/FormSection"
import PageHeader from "@/components/admin/PageHeader"
import SaveBar from "@/components/admin/SaveBar"
import StatusBadge from "@/components/admin/StatusBadge"
import UnsavedGuard from "@/components/admin/UnsavedGuard"
import { useFocusInvalid } from "@/components/admin/useFocusInvalid"
import BannerField from "@/components/form/BannerField"
import CustomInput from "@/components/form/CustomInput"
import InputUploadImage from "@/components/input/InputUploadImage"
import PanelTextArea from "@/components/input/PanelTextArea"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth, useCreateUserPage, useUpdateUserPage } from "@/hooks/auth"
import { useAddPageNetwork } from "@/hooks/page"
import { useMyTournaments } from "@/hooks/tournament"
import { tournamentPath } from "@/layout/admin/navigation"
import { pedirOrganizador } from "@/lib/comunidad"
import { formatDate } from "@/lib/date"
import { CustomToast } from "@/lib/handleToast"
import { isOrganizer, pageReview } from "@/lib/roles"
import { REVIEW } from "@/lib/status"
import { createPageValidation } from "@/lib/validations"

const NO_TOURNAMENTS: MyTournament[] = []

type PageForm = {
  name: string
  description: string
  image: File | string | null
  banner: File | string | null
}

const platformLabel = (platform: string) => platform.charAt(0).toUpperCase() + platform.slice(1)

const isLink = (value: string) => {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function PageFields({ submitLabel }: { submitLabel: string }) {
  const form = useFocusInvalid()

  return (
    <Form ref={form} noValidate>
      <FormSection title="Imágenes" description="La portada va arriba de tu página. La foto acompaña a cada torneo que publicas.">
        <BannerField name="banner" label="Portada" />
        <InputUploadImage name="image" label="Foto de la página" hint="Obligatoria. PNG o JPG, se recorta en círculo." round />
      </FormSection>
      <FormSection title="Datos" description="Cómo te presentas ante los equipos.">
        <CustomInput name="name" label="Nombre" placeholder="Nombre de la página" variant="dark" required />
        <PanelTextArea name="description" label="Descripción" placeholder="Cuéntale a la comunidad quién organiza" required />
      </FormSection>
      <SaveBar submitLabel={submitLabel} />
    </Form>
  )
}

function Networks({ links }: { links: { platform: string; url: string }[] }) {
  const addNetwork = useAddPageNetwork()
  const [url, setUrl] = useState("")
  const [error, setError] = useState("")

  const add = (event: FormEvent) => {
    event.preventDefault()
    const next = url.trim()
    if (!isLink(next)) {
      setError("Pega el enlace completo, por ejemplo https://facebook.com/tu-pagina")
      return
    }
    addNetwork.mutate(next, {
      onSuccess: () => {
        setUrl("")
        CustomToast.success("Red agregada")
      },
    })
  }

  return (
    <FormSection title="Redes" description="Enlaces que aparecen en tu página pública.">
      {links.length > 0 && (
        <ul className="-my-2 divide-y divide-admin-border">
          {links.map((item) => (
            <li key={item.url} className="flex items-center gap-3 py-2 text-sm">
              <span className="w-24 shrink-0 text-admin-muted">{platformLabel(item.platform)}</span>
              <a href={item.url} target="_blank" rel="noreferrer" className="truncate text-admin-text underline-offset-4 hover:underline">
                {item.url}
              </a>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} noValidate className="flex flex-col gap-1.5">
        <label htmlFor="red" className="text-sm font-medium leading-5 text-admin-text">
          Agregar una red
        </label>
        <div className="flex gap-2">
          <Input
            id="red"
            type="url"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value)
              setError("")
            }}
            placeholder="https://"
            aria-invalid={!!error}
            aria-describedby={error ? "red-error" : undefined}
          />
          <Button type="submit" variant="outline" disabled={addNetwork.isPending || !url.trim()}>
            {addNetwork.isPending && <Loader2 className="animate-spin" />}
            Agregar
          </Button>
        </div>
        {error && (
          <p id="red-error" role="alert" className="text-[13px] leading-5 text-admin-danger">
            {error}
          </p>
        )}
      </form>
    </FormSection>
  )
}

function OrganizerPage() {
  const { user } = useAuth()
  const organizer = isOrganizer(user)
  const page = user?.page ?? null
  const review = pageReview(user)
  const resubmit = !organizer && (!page || review === "rejected")
  const { mutateAsync: createPage } = useCreateUserPage()
  const { mutateAsync: updatePage } = useUpdateUserPage()
  const { data: mine = NO_TOURNAMENTS } = useMyTournaments(organizer)
  // En la página pública salen los torneos propios y los que administra.
  const tournaments = mine.filter((item) => (item.myRole ?? "owner") === "owner" || item.myRole === "admin")

  if (!user) return null

  const initial: PageForm = {
    name: page?.name ?? "",
    description: page?.description ?? "",
    image: page?.image ?? null,
    banner: page?.banner ?? null,
  }

  const save = async ({ name, description, image, banner }: PageForm) => {
    if (!image) return
    const payload = { name, description, image, banner }
    if (resubmit) {
      await createPage(payload)
      CustomToast.success("Solicitud enviada. Avísanos por WhatsApp para que la aprobemos")
      return
    }
    await updatePage(payload)
    CustomToast.success("Página actualizada")
  }

  return (
    <div className="pagina-corta space-y-6">
      <PageHeader
        title="Página de organizador"
        description={
          !page && !organizer
            ? "Completa estos datos para pedir tu página. Un administrador revisa cada solicitud."
            : "Lo que ven los equipos cuando entran a tu página."
        }
      />

      {!organizer && page && review && (
        <div className="flex flex-col gap-2 rounded-lg border border-admin-border bg-admin-surface px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
          <StatusBadge status={REVIEW[review]} className="shrink-0" />
          <p className="text-sm text-admin-muted">
            {review === "rejected"
              ? "Corrige los datos y vuelve a enviar la solicitud."
              : "Cuando se apruebe podrás crear y administrar torneos."}
          </p>
        </div>
      )}

      {!organizer && (
        <div className="flex flex-col gap-3 rounded-lg border border-admin-border bg-admin-surface px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-admin-text">Pide que te habiliten por WhatsApp</p>
            <p className="text-sm text-admin-muted">Se abre un mensaje ya escrito con tu nombre y tu correo. Solo tienes que enviarlo.</p>
          </div>
          <Button asChild className="self-start sm:shrink-0 sm:self-center">
            <a href={pedirOrganizador(user)} target="_blank" rel="noreferrer">
              <FaWhatsapp /> Escribir por WhatsApp
            </a>
          </Button>
        </div>
      )}

      <Formik
        initialValues={initial}
        enableReinitialize
        validationSchema={createPageValidation}
        onSubmit={(values, { resetForm }) =>
          save(values)
            .then(() => resetForm({ values }))
            .catch(() => undefined)
        }
      >
        {({ dirty }) => (
          <>
            <UnsavedGuard dirty={dirty} />
            <PageFields submitLabel={resubmit ? (page ? "Volver a enviar" : "Enviar solicitud") : "Guardar cambios"} />
            {resubmit && page && !dirty && (
              <p className="text-sm text-admin-muted">Cambia al menos un dato para volver a enviarla.</p>
            )}
          </>
        )}
      </Formik>

      {page && (
        <div className="border-t border-admin-border pt-6">
          <Networks links={page.socialLinks ?? []} />
        </div>
      )}

      {organizer && tournaments.length > 0 && (
        <div className="border-t border-admin-border pt-6">
          <FormSection title="Tus torneos" description="Los que aparecen en tu página.">
            <ul className="-my-2 divide-y divide-admin-border">
              {tournaments.map((item) => (
                <li key={item._id}>
                  <Link
                    to={tournamentPath(item._id)}
                    className="group flex items-center justify-between gap-3 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
                  >
                    <span className="min-w-0 truncate text-admin-text underline-offset-4 group-hover:underline">{item.name}</span>
                    <span className="shrink-0 text-[13px] text-admin-muted">{formatDate(item.dateStart, "short", "day") || item.game}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </FormSection>
        </div>
      )}
    </div>
  )
}

export default OrganizerPage
