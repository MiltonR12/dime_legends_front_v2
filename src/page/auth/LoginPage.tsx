import LoginForm from "@/components/form/LoginForm"

function LoginPage() {
  return (
    <>
      <h1 className="titular text-6xl sm:text-7xl">Vuelve al juego</h1>
      <p className="mb-8 mt-3 text-lg text-noche-200">Entra para inscribir a tu equipo y administrar tus torneos.</p>
      <LoginForm />
    </>
  )
}

export default LoginPage
