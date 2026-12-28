import { Formik, useField } from "formik"
import { Minus, Plus } from "lucide-react"
import * as Yup from "yup"
import type { ResultTeam } from "@/app/api/result/result.types"
import FormPanel, { PanelForm } from "@/components/admin/FormPanel"
import PanelTextArea from "@/components/input/PanelTextArea"
import { Button } from "@/components/ui/button"
import { useCreateResult } from "@/hooks/result"
import ShotsField from "./ShotsField"

export type ReportableMatch = { _id: string; teamOne: ResultTeam | null; teamTwo: ResultTeam | null }

type Values = { one: number; two: number; images: File[]; note: string }

const schema = (needsShot: boolean) =>
  Yup.object({
    one: Yup.number().required(),
    two: Yup.number()
      .required()
      .when("one", ([one], field) => field.notOneOf([one], "Marca cuántas partidas ganó cada equipo. No puede quedar en empate")),
    images: needsShot ? Yup.array().min(1, "Sube al menos una captura") : Yup.array(),
    note: Yup.string().max(300, "Usa hasta 300 letras"),
  })

function Counter({ name, team }: { name: "one" | "two"; team: string }) {
  const [{ value }, , { setValue }] = useField<number>(name)
  return (
    <div className="flex items-center gap-3">
      <span className="min-w-0 flex-1 truncate text-sm text-admin-text">{team}</span>
      <Button type="button" variant="outline" size="icon" disabled={value <= 0} aria-label={`Restar partida a ${team}`} onClick={() => setValue(value - 1)}>
        <Minus />
      </Button>
      <output aria-label={`Partidas ganadas por ${team}`} className="w-6 text-center text-lg font-semibold tabular-nums text-admin-text">
        {value}
      </output>
      <Button type="button" variant="outline" size="icon" disabled={value >= 99} aria-label={`Sumar partida a ${team}`} onClick={() => setValue(value + 1)}>
        <Plus />
      </Button>
    </div>
  )
}

function ScoreError() {
  const [, { error, touched }] = useField<number>("two")
  if (!touched || !error) return null
  return (
    <p role="alert" className="text-[13px] leading-5 text-admin-danger">
      {error}
    </p>
  )
}

type Props = {
  match: ReportableMatch | null
  open: boolean
  onClose: () => void
  /** Quien lleva el torneo: el resultado queda confirmado al guardarlo. */
  confirm?: boolean
}

function ResultDialog({ match, open, onClose, confirm = false }: Props) {
  const { mutateAsync: createResult } = useCreateResult()
  const one = match?.teamOne?.name ?? "Equipo 1"
  const two = match?.teamTwo?.name ?? "Equipo 2"

  return (
    <FormPanel
      kind="dialog"
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={confirm ? "Registrar resultado" : "Subir resultado"}
      description={confirm ? "El ganador avanza en la llave al guardar." : "El organizador lo revisa antes de que cuente."}
    >
      <Formik<Values>
        key={match?._id}
        initialValues={{ one: 0, two: 0, images: [], note: "" }}
        validationSchema={schema(!confirm)}
        onSubmit={async (values, { setSubmitting }) => {
          if (!match) return
          try {
            await createResult({ battle: match._id, score: { one: values.one, two: values.two }, images: values.images, note: values.note, confirm })
            onClose()
          } catch {
            // El aviso ya lo muestra la API; lo escrito se queda para reintentar.
          } finally {
            setSubmitting(false)
          }
        }}
      >
        <PanelForm submitLabel={confirm ? "Guardar resultado" : "Enviar resultado"}>
          <fieldset className="space-y-2.5">
            <legend className="mb-2 text-sm font-medium text-admin-text">Partidas ganadas</legend>
            <Counter name="one" team={one} />
            <Counter name="two" team={two} />
            <ScoreError />
          </fieldset>
          <ShotsField name="images" required={!confirm} />
          <PanelTextArea name="note" label="Comentario" rows={2} placeholder="Opcional" />
        </PanelForm>
      </Formik>
    </FormPanel>
  )
}

export default ResultDialog
