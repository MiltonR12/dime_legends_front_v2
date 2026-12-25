import { useEffect, useRef, useState } from "react"
import { Form, Formik, type FormikHelpers } from "formik"
import { AnimatePresence, motion } from "framer-motion"
import { Loader2, Send } from "lucide-react"
import * as Yup from "yup"
import { useSendContact } from "@/hooks/contact"
import { WHATSAPP } from "@/lib/comunidad"
import CustomInput from "../form/CustomInput"
import InputPhone from "../input/InputPhone"
import InputTextArea from "../input/InputTextArea"
import Titular from "../motion/Titular"
import Conversacion from "./Conversacion"

const VACIO = { firstName: "", lastName: "", email: "", phone: "", message: "" }
type Valores = typeof VACIO

const esquema = Yup.object().shape({
  firstName: Yup.string().trim().required("Escribe tu nombre"),
  lastName: Yup.string().trim().required("Escribe tu apellido"),
  email: Yup.string().trim().email("Revisa el correo, le falta algo").required("Escribe tu correo"),
  phone: Yup.string().required("Escribe tu teléfono"),
  message: Yup.string().trim().required("Escribe tu mensaje"),
})

const nombreCompleto = ({ firstName, lastName }: Valores) => `${firstName} ${lastName}`.trim()

function Escribenos() {
  const [enviado, setEnviado] = useState<Valores | null>(null)
  const [fallo, setFallo] = useState(false)
  const { mutateAsync: sendContact } = useSendContact()

  const enviar = async (valores: Valores, { resetForm }: FormikHelpers<Valores>) => {
    setFallo(false)
    try {
      await sendContact({
        name: nombreCompleto(valores),
        email: valores.email.trim(),
        phone: valores.phone,
        message: valores.message.trim(),
      })
    } catch {
      // Si falla no se limpia nada: lo escrito tiene que seguir ahi
      return setFallo(true)
    }
    setEnviado(valores)
    resetForm()
  }

  return (
    <section className="py-20 lg:py-28">
      <Formik initialValues={VACIO} validationSchema={esquema} onSubmit={enviar}>
        {({ isSubmitting, values }) => (
          <div className="mx-auto grid max-w-[1320px] gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <Titular lineas={["Escríbenos"]} className="text-[clamp(4.25rem,10vw,8.5rem)]" />
              <AnimatePresence mode="wait" initial={false}>
                {enviado ? (
                  <Confirmacion key="listo" onOtro={() => setEnviado(null)} />
                ) : (
                  <motion.div key="formulario" exit={{ opacity: 0, y: -24 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                    <p className="mb-8 mt-4 max-w-lg text-lg text-noche-100">
                      ¿Dudas con un torneo, un pago o tu equipo? Danos el detalle y cómo ubicarte.
                    </p>
                    <Form noValidate className="space-y-3">
                      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                        <CustomInput label="Nombre" name="firstName" autoComplete="given-name" variant="outline" icon={null} disabled={isSubmitting} />
                        <CustomInput label="Apellido" name="lastName" autoComplete="family-name" variant="outline" icon={null} disabled={isSubmitting} />
                        <CustomInput label="Correo" name="email" type="email" autoComplete="email" variant="outline" icon={null} placeholder="tu@correo.com" disabled={isSubmitting} />
                        <InputPhone label="Teléfono" name="phone" variant="outline" icon={null} disabled={isSubmitting} />
                      </div>
                      <InputTextArea
                        label="Mensaje"
                        name="message"
                        disabled={isSubmitting}
                        labelClassName="text-base font-medium"
                        className="min-h-40 resize-y rounded-none border-2 border-noche-700 bg-noche-900 text-sal transition-colors focus:border-aji-500"
                      />

                      {fallo && (
                        <motion.p role="alert" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} className="escalon bg-red-500 px-5 py-4 text-lg font-medium text-noche-950">
                          No pudimos enviar tu mensaje, pero sigue aquí. Inténtalo otra vez o{" "}
                          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">escríbenos por WhatsApp</a>.
                        </motion.p>
                      )}

                      <button type="submit" disabled={isSubmitting} className="btn btn-aji escalon group w-full sm:w-auto sm:min-w-64">
                        {isSubmitting ? (
                          <><Loader2 className="h-5 w-5 animate-spin" /> Enviando...</>
                        ) : (
                          <><Send className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-1" /> Enviar mensaje</>
                        )}
                      </button>
                    </Form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <Conversacion
                nombre={nombreCompleto(enviado ?? values)}
                mensaje={(enviado ?? values).message}
                estado={enviado ? "enviado" : isSubmitting ? "enviando" : fallo ? "fallo" : "escribiendo"}
              />
            </motion.div>
          </div>
        )}
      </Formik>
    </section>
  )
}

function Confirmacion({ onOtro }: { onOtro: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  // El formulario desaparece y la pagina se encoge: se lleva el foco y la vista a la confirmacion
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ block: "nearest" })
  }, [])

  return (
    <motion.div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="escalon escalon-lg mt-8 scroll-mt-28 bg-maiz-500 p-8 text-noche-950 outline-none sm:p-12"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <p className="titular text-[clamp(3.5rem,7vw,6rem)]">Mensaje enviado</p>
      <p className="mt-4 max-w-md text-xl font-medium">Gracias por escribir. Si es urgente, entra también al grupo de WhatsApp.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-noche escalon">Ir a WhatsApp</a>
        <button type="button" onClick={onOtro} className="btn btn-borde escalon">Escribir otro</button>
      </div>
    </motion.div>
  )
}

export default Escribenos
