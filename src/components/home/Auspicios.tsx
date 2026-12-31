import { FaWhatsapp } from "react-icons/fa"
import comunidad from "@/assets/imgs/arte/nosotros-comunidad.webp"
import { AUSPICIOS } from "@/lib/comunidad"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"

function Auspicios() {
  return (
    <section id="auspicios" className="bg-noche-950 pb-28 pt-20 lg:pb-36 lg:pt-28">
      <div className="mx-auto grid max-w-[1320px] items-center gap-9 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <Aparece desde="izquierda" className="escalon escalon-lg relative">
          <img
            src={comunidad}
            alt=""
            loading="lazy"
            className="aspect-[16/9] w-full object-cover object-[50%_25%] lg:aspect-[4/3]"
          />
          <div aria-hidden className="greca absolute inset-x-0 bottom-0 text-maiz-500" />
        </Aparece>
        <div>
          <Titular lineas={["Auspicia", "Dime Legends"]} className="text-[clamp(3rem,9vw,6.5rem)] text-maiz-500" />
          <Aparece retraso={0.1}>
            <p className="mt-5 max-w-lg text-lg text-noche-100">
              ¿Te gustaría apoyar el próximo torneo? Puedes aportar premios para los equipos, ayudarnos con la transmisión o difundir la convocatoria.
            </p>
            <p className="mt-3 max-w-lg text-lg text-noche-100">
              Cuéntanos tu idea y hablemos de cómo destacar tu marca durante el evento.
            </p>
            <a href={AUSPICIOS} target="_blank" rel="noreferrer" className="btn btn-aji escalon mt-8">
              <FaWhatsapp aria-hidden className="h-6 w-6" /> Quiero auspiciar
            </a>
          </Aparece>
        </div>
      </div>
    </section>
  )
}

export default Auspicios
