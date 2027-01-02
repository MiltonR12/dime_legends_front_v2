import { useEffect, useRef, useState } from "react"
import { Formik } from "formik"
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import PageHeader from "@/components/admin/PageHeader"
import UnsavedGuard from "@/components/admin/UnsavedGuard"
import { useCreateTournament } from "@/hooks/tournament"
import { tournamentPath } from "@/layout/admin/navigation"
import { CustomToast } from "@/lib/handleToast"
import { usesPlayerIds } from "@/lib/mlbbId"
import { cn } from "@/lib/utils"
import { stepFields, validationTournament } from "@/lib/validationTorneo"
import { listGames } from "@/payments/games"
import BannerGallery, { type BannerSlot } from "../input/BannerGallery"
import InputComboBox from "../input/InputComboBox"
import InputDatePicker from "../input/inputDatePicker"
import InputNumber from "../input/InputNumber"
import RichTextField from "../input/RichTextField"
import UploadPhoto from "../input/UploadPhoto"
import { Button } from "../ui/button"
import ArrayInput from "./ArrayInput"
import CustomInput from "./CustomInput"

type StepId = keyof typeof stepFields

const steps: { id: StepId; title: string; hint: string }[] = [
  { id: "identidad", title: "Presentación", hint: "Nombre, juego, fecha y banner" },
  { id: "juego", title: "Detalles", hint: "Descripción, reglas y premios" },
  { id: "cupos", title: "Cupos", hint: "Participantes y cobro" },
]

const GAMES = listGames.map((game) => ({ label: game, value: game }))

const FEES = [
  { paid: false, title: "Gratis", hint: "Los equipos se inscriben sin pagar." },
  { paid: true, title: "Con costo", hint: "Pide un QR y un monto. El número de cuenta es opcional." },
]

type TournamentValues = {
  name: string
  formUrl: string
  groupUrl: string
  bannerSlots: BannerSlot[]
  dateStart: Date
  description: string
  game: string
  rules: string[]
  award: string[]
  minPlayers: number
  maxPlayers: number
  maxTeams: number
  chargeFee: boolean
  qrImage: File | null
  amount: number
  account: string
}

const emptyTournament = (): TournamentValues => ({
  name: "",
  formUrl: "",
  groupUrl: "",
  bannerSlots: [],
  dateStart: new Date(),
  description: "",
  game: "",
  rules: [""],
  award: [""],
  minPlayers: 1,
  maxPlayers: 50,
  maxTeams: 50,
  chargeFee: false,
  qrImage: null,
  amount: 0,
  account: "",
})

function fieldsForStep(step: StepId, chargeFee: boolean): readonly (keyof TournamentValues)[] {
  if (step !== "cupos") return stepFields[step]
  return chargeFee ? stepFields.cupos : ["minPlayers", "maxPlayers", "maxTeams"]
}

function CreateTorneoForm() {
  const [step, setStep] = useState<StepId>("identidad")
  const [initialValues] = useState(emptyTournament)
  const { mutateAsync: createTournament } = useCreateTournament()
  const navigate = useNavigate()
  const heading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const firstStep = useRef(true)
  const currentIndex = steps.findIndex((item) => item.id === step)
  const last = currentIndex === steps.length - 1

  // Cada paso empieza desde su título, también para quien usa teclado o lector de pantalla.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    heading.current?.focus()
  }, [step])

  return (
    <div className="space-y-6">
      <PageHeader title="Crear torneo" description="Podrás cambiar todo después, menos el cobro." />

      <ol className="flex gap-1 border-b sm:gap-2 border-admin-border">
        {steps.map((item, index) => {
          const done = index < currentIndex
          const active = index === currentIndex
          return (
            <li key={item.id} className="min-w-0 flex-auto sm:flex-none">
              <button
                type="button"
                disabled={index > currentIndex}
                aria-current={active ? "step" : undefined}
                onClick={() => setStep(item.id)}
                className={cn(
                  "-mb-px flex w-full items-center gap-2 border-b-2 border-transparent px-1 py-3 text-sm text-admin-muted transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent sm:pr-5",
                  done && "hover:text-admin-text",
                  active && "border-admin-text font-medium text-admin-text"
                )}
              >
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full bg-admin-row text-[11px] font-medium tabular-nums",
                    active && "bg-admin-text text-admin-bg",
                    done && "text-admin-success"
                  )}
                >
                  {done ? <Check className="h-3 w-3" aria-label="Listo" /> : index + 1}
                </span>
                <span className="truncate">{item.title}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <Formik
        initialValues={initialValues}
        validationSchema={validationTournament}
        onSubmit={({ chargeFee, qrImage, bannerSlots, ...values }) => {
          const bannerFiles = bannerSlots.flatMap((slot) => (slot.kind === "new" ? [slot.file] : []))
          if (bannerFiles.length === 0) return
          return createTournament({
            name: values.name,
            description: values.description,
            image: bannerFiles[0],
            banners: bannerFiles.slice(1),
            game: values.game,
            dateStart: values.dateStart.toISOString(),
            formUrl: values.formUrl,
            groupUrl: values.groupUrl.trim(),
            award: values.award.filter((item) => item.trim()),
            rules: values.rules.filter((item) => item.trim()),
            config: {
              minPlayers: values.minPlayers,
              maxPlayers: values.maxPlayers,
              maxTeams: values.maxTeams,
              tipo: "simple",
              registrationEnd: new Date(),
            },
            payment: chargeFee && qrImage ? { qrImage, amount: values.amount, account: values.account } : null,
          })
            .then((created) => {
              CustomToast.success("Torneo creado")
              navigate(created?._id ? tournamentPath(created._id) : "/admin")
            })
            .catch(() => undefined)
        }}
      >
        {({ isSubmitting, values, dirty, validateForm, setFieldTouched, setFieldValue, submitForm }) => {
          const advance = async () => {
            const errors = await validateForm()
            const blocked = fieldsForStep(step, values.chargeFee).filter((field) => errors[field])
            if (blocked.length > 0) {
              blocked.forEach((field) => setFieldTouched(field, true, false))
              window.setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 50)
              return
            }
            if (step === "identidad" && usesPlayerIds(values.game) && values.minPlayers === 1 && values.maxPlayers === 50) {
              // Con el mínimo en 1, un equipo de cinco podría inscribirse con un solo ID.
              void setFieldValue("minPlayers", 5)
              void setFieldValue("maxPlayers", 7)
            }
            if (last) await submitForm()
            else setStep(steps[currentIndex + 1].id)
          }

          return (
            <form
              ref={form}
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                if (!isSubmitting) advance()
              }}
            >
              <UnsavedGuard dirty={dirty && !isSubmitting} />
              <h2 ref={heading} tabIndex={-1} className="mb-5 text-sm text-admin-muted outline-none">
                <span className="sr-only">{steps[currentIndex].title}. </span>
                {steps[currentIndex].hint}
              </h2>

              <div className="space-y-5">
                {step === "identidad" && (
                  <>
                    <CustomInput label="Nombre del torneo" name="name" placeholder="Ej: Copa de invierno" required variant="dark" />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <InputComboBox list={GAMES} label="Juego" name="game" placeholder="Selecciona un juego" required allowCustom />
                      <InputDatePicker label="Fecha de inicio" name="dateStart" required />
                    </div>
                    <BannerGallery required />
                  </>
                )}

                {step === "juego" && (
                  <>
                    <RichTextField
                      label="Descripción"
                      name="description"
                      placeholder="Cuéntale a los equipos de qué se trata"
                      hint="Selecciona un texto para darle formato. Así se verá en la página del torneo."
                      required
                    />
                    <ArrayInput label="Reglas" name="rules" values={values.rules} itemLabel="Regla" addLabel="Añadir regla" maxPlayers={12} />
                    <ArrayInput label="Premios" name="award" values={values.award} itemLabel="Premio" addLabel="Añadir premio" maxPlayers={12} />
                    <CustomInput label="Enlace de inscripción (opcional)" name="formUrl" placeholder="https://forms.gle/..." variant="dark" />
                    <div>
                      <CustomInput label="Grupo de WhatsApp (opcional)" name="groupUrl" placeholder="https://chat.whatsapp.com/..." variant="dark" />
                      <p className="mt-1.5 text-[13px] leading-5 text-admin-muted">Solo lo ven los equipos que se inscriben, para que entren al grupo.</p>
                    </div>
                  </>
                )}

                {step === "cupos" && (
                  <>
                    <div className="grid gap-5 sm:grid-cols-3">
                      <InputNumber label="Mínimo de jugadores" name="minPlayers" />
                      <InputNumber label="Máximo de jugadores" name="maxPlayers" />
                      <InputNumber label="Máximo de equipos" name="maxTeams" max={128} />
                    </div>

                    <fieldset>
                      <legend className="mb-1.5 text-sm font-medium leading-5 text-admin-text">Inscripción</legend>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {FEES.map((option) => (
                          <label
                            key={option.title}
                            className="flex cursor-pointer gap-3 rounded-lg border border-admin-border-strong bg-admin-input p-3.5 transition-colors duration-150 hover:border-admin-muted/60 has-[:checked]:border-admin-accent has-[:checked]:bg-admin-accent/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-admin-accent"
                          >
                            <input
                              type="radio"
                              name="inscripcion"
                              checked={values.chargeFee === option.paid}
                              onChange={() => setFieldValue("chargeFee", option.paid)}
                              className="mt-0.5 h-4 w-4 shrink-0 accent-[rgb(var(--admin-accent))]"
                            />
                            <span>
                              <span className="block text-sm font-medium leading-5 text-admin-text">{option.title}</span>
                              <span className="mt-0.5 block text-[13px] leading-5 text-admin-muted">{option.hint}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {values.chargeFee && (
                      <div className="space-y-5 border-l-2 border-admin-border pl-4">
                        <UploadPhoto name="qrImage" label="QR de pago" />
                        <div className="grid gap-5 sm:grid-cols-2">
                          <InputNumber label="Costo de inscripción" name="amount" required min={1} max={100000} />
                          <CustomInput label="Número de cuenta (opcional)" name="account" variant="dark" />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="mt-8 flex justify-between gap-3 border-t border-admin-border pt-5">
                {currentIndex > 0 ? (
                  <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => setStep(steps[currentIndex - 1].id)}>
                    <ArrowLeft /> Anterior
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="animate-spin" />}
                  {last ? (isSubmitting ? "Creando torneo" : "Crear torneo") : "Siguiente"}
                  {!last && <ArrowRight />}
                </Button>
              </div>
            </form>
          )
        }}
      </Formik>
    </div>
  )
}

export default CreateTorneoForm
