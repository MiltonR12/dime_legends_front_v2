import { Form, Formik } from "formik"
import { Navigate, useSearchParams } from "react-router-dom"
import { Check, Loader2, Phone } from "lucide-react"
import * as Yup from "yup"
import InputPhone from "@/components/input/InputPhone"
import { useAuth, useLogout, useSaveContact } from "@/hooks/auth"
import { returnPath } from "@/lib/returnPath"
import { faltaTelefono, telefonoSchema } from "@/lib/telefono"

const esquema = Yup.object({ contact: telefonoSchema })

/** Último paso del registro, con correo o con Google. Al guardar, la cuenta cambia y se sigue a `next`. */
function CompletePage() {
  const [searchParams] = useSearchParams()
  const next = returnPath(searchParams.toString())
  const { user, isLoading } = useAuth()
  const { mutateAsync: guardar } = useSaveContact()
  const salir = useLogout()

  if (isLoading) return <p role="status" className="text-lg text-noche-200">Cargando tu cuenta...</p>
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  if (!faltaTelefono(user)) return <Navigate to={next} replace />

  return (
    <>
      <h1 className="titular text-6xl sm:text-7xl">Falta tu número</h1>
      <p className="mb-8 mt-3 text-lg text-noche-200">
        Hola, {user.firstName}. Déjanos tu teléfono para terminar tu registro y poder ubicarte por tus torneos. No se muestra en la web.
      </p>
      <Formik
        initialValues={{ contact: "" }}
        validationSchema={esquema}
        // Si falla, el aviso ya salió y el número sigue escrito
        onSubmit={({ contact }) => guardar(contact).then(() => undefined, () => undefined)}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="flex flex-col gap-4">
            <InputPhone
              label="Teléfono"
              name="contact"
              placeholder="Tu número de teléfono"
              variant="outline"
              icon={<Phone className="h-5 w-5 text-aji-400" />}
              disabled={isSubmitting}
            />
            <button type="submit" disabled={isSubmitting} className="btn btn-aji escalon w-full">
              {isSubmitting ? (
                <><Loader2 className="h-5 w-5 animate-spin" /> Guardando...</>
              ) : (
                <><Check className="h-5 w-5" /> Terminar registro</>
              )}
            </button>
          </Form>
        )}
      </Formik>
      <p className="mt-6 text-center text-noche-300">
        <span className="break-words">Entraste con {user.email}.</span>{" "}
        <button type="button" onClick={salir} className="font-semibold text-maiz-500 underline underline-offset-4 hover:text-sal">
          Usar otra cuenta
        </button>
      </p>
    </>
  )
}

export default CompletePage
