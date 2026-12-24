/** Silueta de CardTorneo mientras llegan los datos. */
function CardTorneoSkeleton() {
  return (
    <div aria-hidden className="escalon bg-noche-800">
      <div className="aspect-[16/10] animate-cargando bg-noche-700" />
      <div className="space-y-4 p-5">
        <div className="h-8 w-3/4 animate-cargando bg-noche-700 [animation-delay:120ms]" />
        <div className="h-4 w-1/2 animate-cargando bg-noche-700 [animation-delay:240ms]" />
        <div className="h-2.5 w-full animate-cargando bg-noche-700 [animation-delay:360ms]" />
        <div className="ml-auto h-11 w-36 animate-cargando bg-noche-700 [animation-delay:480ms]" />
      </div>
    </div>
  )
}

export default CardTorneoSkeleton
