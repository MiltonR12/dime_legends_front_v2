import { Copy } from "lucide-react"
import { SCREEN_LABEL, SCREENS, type DeskEvent, type HeroCard } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { CustomToast } from "@/lib/handleToast"
import ObsConnect from "./ObsConnect"

const copy = (text: string) =>
  navigator.clipboard
    .writeText(text)
    .then(() => CustomToast.info("Enlace copiado"))
    .catch(() => CustomToast.error("No se pudo copiar el enlace"))

function LinkRow({ label, href }: { label: string; href: string }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-24 shrink-0 text-admin-muted">{label}</span>
      <code className="min-w-0 flex-1 truncate text-admin-text">{href}</code>
      <Button type="button" variant="outline" size="sm" aria-label={`Copiar el enlace de ${label}`} onClick={() => copy(href)}>Copiar</Button>
    </div>
  )
}

function ObsTab({ id, heroes, send }: { id: string; heroes: HeroCard[]; send: (event: DeskEvent) => Promise<boolean> }) {
  const href = `${window.location.origin}/obs/${id}`
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-admin-text">Un solo enlace para OBS</h2>
        <div className="flex flex-wrap items-center gap-3">
          <code className="min-w-0 flex-[1_1_16rem] break-all rounded-md border border-admin-border bg-admin-input px-3 py-2 text-sm text-admin-text">{href}</code>
          <Button type="button" onClick={() => copy(href)}><Copy /> Copiar enlace</Button>
        </div>
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-admin-muted">
          <li>En OBS agrega una fuente de tipo Navegador y pega el enlace.</li>
          <li>Pon 1920 de ancho y 1080 de alto, y déjala encima de la captura del juego.</li>
          <li>Desde aquí eliges qué pantalla sale. No hace falta cambiar de escena.</li>
        </ol>
        <p className="text-sm leading-6 text-admin-muted">También puedes manejarla desde el celular: abre esta misma página con tu cuenta.</p>
      </section>
      <details className="group">
        <summary className="cursor-pointer text-sm font-semibold text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent">Un enlace por pantalla</summary>
        <p className="mt-2 text-[13px] leading-5 text-admin-muted">Cada uno muestra siempre la misma pantalla, sin importar lo que esté al aire. Los que ya usabas siguen funcionando.</p>
        <div className="mt-3 space-y-2">
          {SCREENS.map((screen) => <LinkRow key={screen} label={SCREEN_LABEL[screen]} href={`${href}/${screen}`} />)}
        </div>
      </details>
      <ObsConnect heroes={heroes} onApply={(slots) => send({ type: "detected", ...slots })} />
    </div>
  )
}

export default ObsTab
