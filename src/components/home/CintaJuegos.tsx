/** Cinta sin fin con los juegos que tienen torneos publicados. */
function CintaJuegos({ juegos }: { juegos: string[] }) {
  if (!juegos.length) return null

  // Se repite hasta llenar pantallas anchas; la segunda mitad cierra el bucle sin saltos
  const vuelta = Array.from({ length: Math.ceil(10 / juegos.length) }, () => juegos).flat()

  return (
    <section aria-label={`Juegos con torneos: ${juegos.join(", ")}`} className="overflow-hidden bg-aji-500 py-4 text-noche-950">
      <div aria-hidden className="flex w-max animate-cinta">
        {[0, 1].map((mitad) => (
          <ul key={mitad} className="flex shrink-0 items-center">
            {vuelta.map((juego, i) => (
              <li key={i} className="titular flex items-center whitespace-nowrap text-4xl !leading-none sm:text-5xl">
                {juego}
                <span className="chakana mx-6 h-5 w-5 bg-noche-950" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}

export default CintaJuegos
