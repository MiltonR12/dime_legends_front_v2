import Aparece from "../motion/Aparece"
import Contador from "../motion/Contador"
import { CIFRAS } from "./datos"

function Cifras() {
  return (
    <section aria-label="Dime Legends en cifras" className="relative bg-maiz-500 text-noche-950">
      <div aria-hidden className="greca absolute inset-x-0 -top-6 text-maiz-500" />
      <dl className="mx-auto grid max-w-[1320px] grid-cols-[1.5fr_1fr] gap-x-6 gap-y-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.6fr_1fr_1.6fr_auto] lg:gap-x-10 lg:py-20">
        {CIFRAS.map(({ valor, nombre }, i) => (
          <Aparece key={nombre} retraso={i * 0.1} className="flex flex-col-reverse">
            <dt className="text-lg font-semibold sm:text-2xl">{nombre}</dt>
            <dd className="font-marcador text-[clamp(4.5rem,9.5vw,9rem)] leading-[0.8]">
              <Contador valor={valor} />+
            </dd>
          </Aparece>
        ))}
      </dl>
    </section>
  )
}

export default Cifras
