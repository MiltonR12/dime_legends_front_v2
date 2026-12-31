import { useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Form, Formik } from "formik"
import { SearchX, Trash2 } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"
import * as Yup from "yup"
import type { SponsorDraft } from "@/app/api/tournament/tournament"
import type { TournamentOne, TournamentPhase } from "@/app/api/tournament/tournament.types"
import EmptyState from "@/components/admin/EmptyState"
import FormSection from "@/components/admin/FormSection"
import PageHeader from "@/components/admin/PageHeader"
import PageLoading from "@/components/admin/PageLoading"
import SaveBar from "@/components/admin/SaveBar"
import UnsavedGuard from "@/components/admin/UnsavedGuard"
import { useFocusInvalid } from "@/components/admin/useFocusInvalid"
import ArrayInput from "@/components/form/ArrayInput"
import CustomInput from "@/components/form/CustomInput"
import BannerGallery, { BANNER_FILE_TOKEN, savedBannerSlots } from "@/components/input/BannerGallery"
import InputComboBox from "@/components/input/InputComboBox"
import InputDatePicker from "@/components/input/inputDatePicker"
import InputNumber from "@/components/input/InputNumber"
import RichTextField from "@/components/input/RichTextField"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { queryKeys } from "@/hooks/queryKeys"
import { useTournamentStaff } from "@/hooks/staff"
import { useDeleteTournament, useTournament, useTournamentSummary, useUpdateTournament } from "@/hooks/tournament"
import { formatDate } from "@/lib/date"
import { CustomToast } from "@/lib/handleToast"
import { PHASE, PHASES } from "@/lib/status"
import { groupUrlSchema } from "@/lib/validationTorneo"
import TournamentSponsors, { sponsorsSchema } from "./TournamentSponsors"
import TournamentStaff from "@/page/admin/TournamentStaff"
import { listGames } from "@/payments/games"

const GAMES = listGames.map((item) => ({ label: item, value: item }))

const FORMATS = [
  { label: "Eliminación simple", value: "simple" },
  { label: "Doble eliminación", value: "doble" },
  { label: "Formato normal", value: "normal" },
]

const tournamentSchema = Yup.object({
  name: Yup.string().trim().required("Escribe el nombre del torneo"),
  description: Yup.string().trim().required("Escribe una descripción"),
  game: Yup.string().required("Elige un juego"),
  dateStart: Yup.date().required("Elige la fecha de inicio"),
  tipo: Yup.string().oneOf(["simple", "doble", "normal"]).required(),
  minPlayers: Yup.number().min(1).required(),
  maxPlayers: Yup.number()
    .required()
    .min(Yup.ref("minPlayers"), "Debe ser mayor o igual al mínimo"),
  maxTeams: Yup.number().min(1).required(),
  groupUrl: groupUrlSchema,
  sponsors: sponsorsSchema,
})

const formOf = (tournament: TournamentOne) => ({
  name: tournament.name,
  description: tournament.description ?? "",
  groupUrl: tournament.groupUrl ?? "",
  game: tournament.game,
  dateStart: new Date(tournament.dateStart),
  tipo: tournament.config?.tipo ?? ("simple" as const),
  minPlayers: tournament.config?.minPlayers || 1,
  maxPlayers: tournament.config?.maxPlayers || 5,
  maxTeams: tournament.config?.maxTeams || 16,
  rules: tournament.rules?.length ? tournament.rules : [""],
  award: tournament.award?.length ? tournament.award : [""],
  bannerSlots: savedBannerSlots(tournament),
  sponsors: tournament.sponsors as SponsorDraft[] | undefined,
})

type Values = ReturnType<typeof formOf>

function TournamentFields({ values, accepted, paid, legacy }: { values: Values; accepted?: number; paid: boolean; legacy?: TournamentOne["legacySponsors"] }) {
  const form = useFocusInvalid()

  return (
    <Form ref={form} noValidate>
      <FormSection title="Presentación" description="Lo primero que ven los equipos en la página del torneo.">
        <BannerGallery />
        <CustomInput label="Nombre del torneo" name="name" variant="dark" required />
        <RichTextField label="Descripción" name="description" hint="Selecciona un texto para darle formato. Así se verá en la página del torneo." required />
        <InputDatePicker label="Fecha de inicio" name="dateStart" required />
      </FormSection>

      <FormSection title="Juego" description="El juego publicado y el formato de la llave.">
        <div className="grid gap-5 sm:grid-cols-2">
          <InputComboBox label="Juego" name="game" required list={GAMES} />
          <InputComboBox label="Formato" name="tipo" list={FORMATS} />
        </div>
      </FormSection>

      <FormSection
        title="Cupos"
        description={
          <>
            {accepted !== undefined && `${accepted} ${accepted === 1 ? "equipo aceptado" : "equipos aceptados"} de ${values.maxTeams}. `}
            La inscripción es {paid ? "de pago" : "gratuita"}.
          </>
        }
      >
        <div className="grid gap-5 sm:grid-cols-3">
          <InputNumber label="Mínimo de jugadores" name="minPlayers" min={1} max={20} />
          <InputNumber label="Máximo de jugadores" name="maxPlayers" min={1} max={20} />
          <InputNumber label="Máximo de equipos" name="maxTeams" min={1} max={128} />
        </div>
      </FormSection>

      <FormSection title="Grupo de WhatsApp" description="Se muestra a cada equipo cuando termina de inscribirse.">
        <div>
          <CustomInput label="Grupo de WhatsApp (opcional)" name="groupUrl" placeholder="https://chat.whatsapp.com/..." variant="dark" />
          <p className="mt-1.5 text-[13px] leading-5 text-admin-muted">Solo lo ven los equipos que se inscriben, para que entren al grupo.</p>
        </div>
      </FormSection>

      <FormSection title="Reglas y premios" description="Uno por línea. Enter añade el siguiente.">
        <ArrayInput label="Reglas" name="rules" values={values.rules} itemLabel="Regla" addLabel="Añadir regla" minPlayers={0} maxPlayers={12} />
        <ArrayInput label="Premios" name="award" values={values.award} itemLabel="Premio" addLabel="Añadir premio" minPlayers={0} maxPlayers={12} />
      </FormSection>

      <TournamentSponsors legacy={legacy} />
      <SaveBar />
    </Form>
  )
}

function TournamentSettings({ tournament }: { tournament: TournamentOne }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const deleted = useRef(false)

  // Los datos del torneo borrado se olvidan al salir de la página: si se quitan con ella
  // abierta, los vuelve a pedir y el error 404 tapa el aviso de que se eliminó.
  useEffect(
    () => () => {
      if (deleted.current) queryClient.removeQueries({ queryKey: queryKeys.tournaments.detail(tournament._id) })
    },
    [queryClient, tournament._id]
  )
  const { data: staff } = useTournamentStaff(tournament._id)
  const { data: summary } = useTournamentSummary()
  const { mutateAsync: updateTournament } = useUpdateTournament()
  const { mutate: patchTournament, isPending: patching } = useUpdateTournament()
  const { mutateAsync: deleteTournament, isPending: deleting } = useDeleteTournament()
  const [askDelete, setAskDelete] = useState(false)
  const accepted = summary?.list.find((item) => item._id === tournament._id)?.accepted

  const save = (values: Values) =>
    updateTournament({
      _id: tournament._id,
      name: values.name,
      description: values.description,
      // Solo si cambió: con datos guardados de antes de entrar, el campo sale vacío y borraría el enlace.
      groupUrl: values.groupUrl.trim() === (tournament.groupUrl ?? "") ? undefined : values.groupUrl.trim(),
      game: values.game,
      dateStart: values.dateStart.toISOString(),
      rules: values.rules,
      award: values.award,
      sponsors: values.sponsors,
      bannerOrder: values.bannerSlots.map((slot) => (slot.kind === "saved" ? slot.url : BANNER_FILE_TOKEN)),
      bannerFiles: values.bannerSlots.flatMap((slot) => (slot.kind === "new" ? [slot.file] : [])),
      config: {
        minPlayers: Number(values.minPlayers),
        maxPlayers: Number(values.maxPlayers),
        maxTeams: Number(values.maxTeams),
        tipo: values.tipo,
        ...(tournament.config?.registrationEnd ? { registrationEnd: new Date(tournament.config.registrationEnd) } : {}),
      },
    })

  const remove = () =>
    deleteTournament(tournament._id)
      .then(() => {
        deleted.current = true
        CustomToast.success(`${tournament.name} fue eliminado`)
        navigate("/admin", { replace: true })
      })
      .catch(() => undefined)

  return (
    <div className="pagina-corta space-y-6">
      <PageHeader
        title={tournament.name}
        description={`${tournament.game}. Empieza el ${formatDate(tournament.dateStart, "large")}.`}
        actions={
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2.5 text-sm text-admin-text">
              <Switch
                checked={tournament.status}
                disabled={patching}
                onCheckedChange={(status) =>
                  patchTournament(
                    { _id: tournament._id, status },
                    { onSuccess: () => CustomToast.success(status ? "El torneo ya se ve en el sitio" : "El torneo quedó oculto") }
                  )
                }
              />
              Visible en el sitio
            </label>
            <Select
              value={tournament.phase ?? "inscription"}
              disabled={patching}
              onValueChange={(phase: TournamentPhase) =>
                patchTournament(
                  { _id: tournament._id, phase },
                  { onSuccess: () => CustomToast.success(`Fase del torneo: ${PHASE[phase].label}`) }
                )
              }
            >
              <SelectTrigger aria-label="Fase del torneo" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {PHASES.map((phase) => (
                  <SelectItem key={phase} value={phase}>
                    {PHASE[phase].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <Formik<Values>
        initialValues={formOf(tournament)}
        validationSchema={tournamentSchema}
        onSubmit={(values, { resetForm }) =>
          save(values)
            .then((updated) => {
              resetForm({ values: updated ? formOf(updated) : values })
              CustomToast.success("Cambios guardados")
            })
            .catch(() => undefined)
        }
      >
        {({ values, dirty }) => (
          <>
            <UnsavedGuard dirty={dirty} />
            <TournamentFields legacy={tournament.legacySponsors} values={values} accepted={accepted} paid={!!tournament.payment} />
          </>
        )}
      </Formik>

      <div className="border-t border-admin-border pt-6 empty:hidden">
        <TournamentStaff tournamentId={tournament._id} game={tournament.game} />
      </div>

      {staff?.isOwner && (
        <div className="border-t border-admin-border pt-6">
          <FormSection title="Eliminar torneo" description="Borra también sus inscripciones y sus versus.">
            <Button type="button" variant="destructive-outline" onClick={() => setAskDelete(true)}>
              <Trash2 /> Eliminar torneo
            </Button>
          </FormSection>
          <ModalDelete
            isOpen={askDelete}
            onClose={() => setAskDelete(false)}
            onSuccess={remove}
            pending={deleting}
            title={`¿Eliminar ${tournament.name}?`}
            description="Se borran las inscripciones, los versus y la configuración de la transmisión. No se puede deshacer. Si solo quieres que no se vea, apaga «Visible en el sitio»."
            confirmLabel="Eliminar torneo"
          />
        </div>
      )}
    </div>
  )
}

function TorneoAdminPage() {
  const { id } = useParams()
  const { data: tournament, isLoading } = useTournament(id)

  if (isLoading) return <PageLoading />

  if (!tournament) {
    return (
      <EmptyState
        icon={SearchX}
        title="No encontramos este torneo"
        text="Puede que lo hayan eliminado o que ya no tengas acceso."
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/admin">Volver al resumen</Link>
          </Button>
        }
      />
    )
  }

  // La clave reinicia el formulario al pasar de un torneo a otro.
  return <TournamentSettings key={tournament._id} tournament={tournament} />
}

export default TorneoAdminPage
