import { Link } from "react-router-dom"
import * as AccordionPrimitive from "@radix-ui/react-accordion"
import { ArrowRight } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem } from "../ui/accordion"
import Aparece from "../motion/Aparece"
import Titular from "../motion/Titular"
import { PREGUNTAS } from "./datos"

function Preguntas() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Titular lineas={["Preguntas", "frecuentes"]} className="text-[clamp(4rem,8vw,7rem)]" />

        <Aparece desde="derecha">
          <Accordion type="single" collapsible defaultValue={PREGUNTAS[0].pregunta}>
            {PREGUNTAS.map(({ pregunta, respuesta, enlace }) => (
              <AccordionItem key={pregunta} value={pregunta} className="border-b-2 border-noche-700">
                <AccordionPrimitive.Header>
                  <AccordionPrimitive.Trigger className="foco group flex w-full items-center justify-between gap-6 py-6 text-left transition-colors duration-150 hover:text-maiz-500 data-[state=open]:text-maiz-500 lg:py-8">
                    <span className="titular text-[clamp(2.25rem,4.2vw,3.75rem)]">{pregunta}</span>
                    {/* La chakana ya es un signo de mas: al abrir gira y se vuelve una equis */}
                    <span aria-hidden className="chakana h-9 w-9 shrink-0 bg-aji-500 transition duration-300 ease-out group-data-[state=open]:rotate-45 group-data-[state=open]:bg-maiz-500 lg:h-11 lg:w-11" />
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
                <AccordionContent className="max-w-xl pb-8 text-lg text-noche-100 lg:text-xl">
                  <p>{respuesta}</p>
                  <Link to={enlace.to} className="foco group mt-3 inline-flex min-h-12 items-center gap-2 font-bold text-aji-400 transition-colors duration-150 hover:text-maiz-500">
                    {enlace.texto} <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Aparece>
      </div>
    </section>
  )
}

export default Preguntas
