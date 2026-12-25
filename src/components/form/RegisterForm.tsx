import { Form, Formik } from "formik"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useLoginGoogle, useRegister } from "@/hooks/auth"
import { returnPath } from "@/lib/returnPath"
import { registerValidation } from "@/lib/validations"
import { GoogleLogin } from "@react-oauth/google"
import { Separator } from "@/components/ui/separator"
import { User, Phone, Loader2, UserPlus } from "lucide-react"
import CustomInput from "./CustomInput"
import InputPhone from "../input/InputPhone"

function RegisterForm() {
  const { mutateAsync: registerUser } = useRegister()
  const { mutateAsync: loginGoogle } = useLoginGoogle()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = returnPath(searchParams.toString())
  const loginTo = searchParams.get("next") ? `/login?next=${encodeURIComponent(searchParams.get("next") || "")}` : "/login"

  return (
    <Formik
      initialValues={{
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        contact: 0,
      }}
      onSubmit={(values, { setSubmitting }) => {
        registerUser(values)
          .then(() => {
            navigate(loginTo)
          })
          .catch(() => {
            setSubmitting(false)
          })
      }}
      validationSchema={registerValidation}
    >
      {({ handleSubmit, isSubmitting }) => (
        <Form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="space-y-4">
            {/* Name fields in grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CustomInput
                label="Nombre"
                id="firstName"
                name="firstName"
                type="text"
                placeholder="Tu nombre"
                variant="outline"
                icon={<User className="h-5 w-5 text-aji-400" />}
              />
              <CustomInput
                label="Apellido"
                id="lastName"
                name="lastName"
                type="text"
                placeholder="Tu apellido"
                variant="outline"
                icon={<User className="h-5 w-5 text-aji-400" />}
              />
            </div>

            {/* Email field */}
            <CustomInput
              label="Correo electrónico"
              id="email"
              name="email"
              type="email"
              placeholder="ejemplo@correo.com"
              variant="outline"
            />
            <CustomInput
              label="Contraseña"
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              variant="outline"
            />

            <InputPhone
              label="Teléfono de contacto"
              id="contact"
              name="contact"
              placeholder="Tu número de teléfono"
              variant="outline"
              icon={<Phone className="h-5 w-5 text-aji-400" />}
            />

          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-aji escalon w-full"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" /> Registrando...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" /> Crear cuenta
              </span>
            )}
          </button>

          <div className="relative my-2">
            <Separator className="bg-noche-700/30" />
            <span className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-noche-950 px-3 text-noche-200">
              O continúa con
            </span>
          </div>

          <div className="flex justify-center">
            <div className="w-full">
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  const token = credentialResponse.credential
                  if (!token) return
                  loginGoogle(token)
                    .then(() => {
                      navigate(next)
                    })
                    .catch(() => undefined)
                }}
                theme="filled_black"
                shape="pill"
                size="large"
                logo_alignment="center"
                width="100%"
                text="continue_with"
              />
            </div>
          </div>

          {/* Login link */}
          <div className="text-center mt-2">
            <p className="text-noche-300">
              ¿Ya tienes cuenta?{" "}
              <Link
                to={loginTo}
                className="font-semibold text-maiz-500 underline underline-offset-4 hover:text-sal"
              >
                Iniciar sesión
              </Link>
            </p>
          </div>
        </Form>
      )}
    </Formik>
  )
}

export default RegisterForm
