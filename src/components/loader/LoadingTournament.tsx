/** Chakana de nueve bloques que se encienden en espiral. */
const ORDEN = [0, 1, 2, 5, 8, 7, 6, 3, 4]

function LoadingTournament({ texto = "Cargando torneo…" }: { texto?: string }) {
  return (
    <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-6 bg-noche-950">
      <div aria-hidden className="grid grid-cols-3 gap-1.5">
        {ORDEN.map((_, i) => (
          <span
            key={i}
            className="h-5 w-5 animate-cargando bg-aji-500"
            style={{ animationDelay: `${ORDEN.indexOf(i) * 110}ms` }}
          />
        ))}
      </div>
      <p className="text-noche-200">{texto}</p>
    </div>
  )
}

export default LoadingTournament
