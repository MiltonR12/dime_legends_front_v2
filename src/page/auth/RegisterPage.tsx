import RegisterForm from "@/components/form/RegisterForm"

function RegisterPage() {
  return (
    <>
      <h1 className="titular text-6xl sm:text-7xl">Crea tu cuenta</h1>
      <p className="mb-8 mt-3 text-lg text-noche-200">Es gratis y te sirve para jugar y para organizar.</p>
      <RegisterForm />
    </>
  )
}

export default RegisterPage
