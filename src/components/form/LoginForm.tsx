import { Form, Formik } from "formik"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useLogin, useLoginGoogle } from "@/hooks/auth"
import { loginValidation } from "@/lib/validations"
import { GoogleLogin } from "@react-oauth/google"
import { CustomToast } from "@/lib/handleToast"
import { returnPath } from "@/lib/returnPath"
import { trasEntrar } from "@/lib/telefono"
import { Separator } from "@/components/ui/separator"
import { Mail, Lock, Loader2 } from "lucide-react"
import CustomInput from "./CustomInput"

function LoginForm() {

  const { mutateAsync: login } = useLogin()
  const { mutateAsync: loginGoogle } = useLoginGoogle()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = returnPath(searchParams.toString())

  return (
    <Formik
      initialValues={{ email: "", password: "" }}
      onSubmit={(values, { setSubmitting }) => {
        login(values)
          .then((user) => {
            navigate(trasEntrar(user, next))
          })
          .catch(() => undefined)
          .finally(() => {
            setSubmitting(false)
          })
      }}
      validationSchema={loginValidation}
    >
      {({ isSubmitting }) => (
        <Form className="flex flex-col gap-6">
          <div className="space-y-4">
            <CustomInput
              label="Correo electrónico"
              name="email"
              type="email"
              placeholder="ejemplo@correo.com"
              variant="outline"
              icon={<Mail className=" h-5 w-5 text-aji-400" />}
            />

            <CustomInput
              label="Contraseña"
              name="password"
              type="password"
              placeholder="••••••••"
              variant="outline"
              icon={<Lock className="h-5 w-5 text-aji-400" />}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-aji escalon w-full"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" /> Iniciando sesión...
              </span>
            ) : (
              "Iniciar sesión"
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
                    .then((user) => {
                      navigate(trasEntrar(user, next))
                    })
                    .catch(() => undefined)
                }}
                onError={() => {
                  CustomToast.error("Error al iniciar sesión con Google")
                }}
                theme="filled_black"
                shape="pill"
                size="large"
                logo_alignment="center"
                text="continue_with"
              />
            </div>
          </div>

          <div className="text-center mt-4">
            <p className="text-noche-300">
              ¿No tienes cuenta?{" "}
              <Link
                to={searchParams.get("next") ? `/register?next=${encodeURIComponent(searchParams.get("next") || "")}` : "/register"}
                className="font-semibold text-maiz-500 underline underline-offset-4 hover:text-sal"
              >
                Regístrate
              </Link>
            </p>
          </div>
        </Form>
      )}
    </Formik>
  )
}

export default LoginForm
