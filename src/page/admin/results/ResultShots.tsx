/** Capturas del resultado. Cada una se abre completa en otra pestaña. */
function ResultShots({ images }: { images: string[] }) {
  if (images.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {images.map((url, index) => (
        <li key={url}>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir captura ${index + 1}`}
            className="block h-16 w-28 overflow-hidden rounded-md border border-admin-border bg-admin-input transition-colors duration-150 hover:border-admin-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
          >
            <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </a>
        </li>
      ))}
    </ul>
  )
}

export default ResultShots
