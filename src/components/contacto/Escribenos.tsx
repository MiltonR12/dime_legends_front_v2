import { useEffect, useRef, useState } from "react"
import { Form, Formik } from "formik"
import { AnimatePresence, motion } from "framer-motion"
import { FaWhatsapp } from "react-icons/fa"
import { isPossiblePhoneNumber } from "react-phone-number-input"
import * as Yup from "yup"
import { escribirContacto } from "@/lib/comunidad"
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
  phone: Yup.string()
    .required("Escribe tu teléfono")
    .test("telefono", "Revisa el teléfono, no parece completo", (valor) => !valor || isPossiblePhoneNumber(valor)),
  // Un enlace de WhatsApp demasiado largo puede llegar cortado
  message: Yup.string().trim().required("Escribe tu mensaje").max(1500, "El mensaje es muy largo, resúmelo un poco"),
})

const nombreCompleto = ({ firstName, lastName }: Valores) => `${firstName.trim()} ${lastName.trim()}`.trim()

function Escribenos() {
  const [enlace, setEnlace] = useState<string | null>(null)

  const enviar = (valores: Valores) => {
    const url = escribirContacto({
      nombre: nombreCompleto(valores),
      correo: valores.email.trim(),
      telefono: valores.phone,
      mensaje: valores.message.trim(),
    })
    // Si el navegador bloquea la ventana, el mismo enlace queda en la confirmacion
    const ventana = window.open(url, "_blank")
    if (ventana) ventana.opener = null
    setEnlace(url)
  }

  return (
    <section className="py-20 lg:py-28">
      <Formik initialValues={VACIO} validationSchema={esquema} onSubmit={enviar}>
        {({ values }) => (
          <div className="mx-auto grid max-w-[1320px] gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <Titular lineas={["Escríbenos"]} className="text-[clamp(4.25rem,10vw,8.5rem)]" />
              <AnimatePresence mode="wait" initial={false}>
                {enlace ? (
                  <Confirmacion key="listo" enlace={enlace} onCambiar={() => setEnlace(null)} />
                ) : (
                  <motion.div key="formulario" exit={{ opacity: 0, y: -24 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                    <p className="mb-8 mt-4 max-w-lg text-lg text-noche-100">
                      ¿Dudas con un torneo, un pago o tu equipo? Completa tus datos y te abrimos WhatsApp con el mensaje ya escrito.
                    </p>
                    <Form noValidate className="space-y-3">
                      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                        <CustomInput label="Nombre" name="firstName" autoComplete="given-name" variant="outline" icon={null} />
                        <CustomInput label="Apellido" name="lastName" autoComplete="family-name" variant="outline" icon={null} />
                        <CustomInput label="Correo" name="email" type="email" autoComplete="email" variant="outline" icon={null} placeholder="tu@correo.com" />
                        <InputPhone label="Teléfono" name="phone" variant="outline" icon={null} />
                      </div>
                      <InputTextArea
                        label="Mensaje"
                        name="message"
                        labelClassName="text-base font-medium"
                        className="min-h-40 resize-y rounded-none border-2 border-noche-700 bg-noche-900 text-sal transition-colors focus:border-aji-500"
                      />

                      <button type="submit" className="btn btn-aji escalon w-full sm:w-auto sm:min-w-64">
                        <FaWhatsapp aria-hidden className="h-6 w-6" /> Enviar por WhatsApp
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
                nombre={nombreCompleto(values)}
                mensaje={values.message}
                estado={enlace ? "listo" : "escribiendo"}
              />
            </motion.div>
          </div>
        )}
      </Formik>
    </section>
  )
}

/** La web no puede enviarlo por la persona: solo deja el chat escrito. */
function Confirmacion({ enlace, onCambiar }: { enlace: string; onCambiar: () => void }) {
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
      <p className="titular text-[clamp(3.5rem,7vw,6rem)]">Falta un toque</p>
      <p className="mt-4 max-w-md text-xl font-medium">Tu mensaje ya está escrito en WhatsApp: toca enviar para que nos llegue. Si no se abrió, usa este botón.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={enlace} target="_blank" rel="noreferrer" className="btn btn-noche escalon"><FaWhatsapp aria-hidden className="h-6 w-6" /> Abrir WhatsApp</a>
        <button type="button" onClick={onCambiar} className="btn btn-borde escalon">Cambiar mensaje</button>
      </div>
    </motion.div>
  )
}

export default Escribenos
