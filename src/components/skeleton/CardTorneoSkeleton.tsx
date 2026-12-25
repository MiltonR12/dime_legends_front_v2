/** Silueta de CardTorneo mientras llegan los datos. */
function CardTorneoSkeleton() {
  return (
    <div aria-hidden className="relative">
      <div className="escalon escalon-lg flex min-h-[33rem] flex-col justify-end bg-noche-800">
        <div className="space-y-4 px-6 pb-8">
          <div className="h-20 w-36 animate-cargando bg-noche-700" />
          <div className="h-9 w-4/5 animate-cargando bg-noche-700 [animation-delay:120ms]" />
          <div className="h-5 w-1/2 animate-cargando bg-noche-700 [animation-delay:240ms]" />
          <div className="h-2.5 w-full animate-cargando bg-noche-700 [animation-delay:360ms]" />
        </div>
        <div className="relative h-16 bg-noche-700"><span className="greca greca-sm absolute inset-x-0 -top-3 text-noche-700" /></div>
      </div>
      <div className="banderin absolute -top-2.5 left-6 h-24 w-[5.25rem] bg-noche-700" />
    </div>
  )
}

export default CardTorneoSkeleton
