import { useRef, useState } from "react"
import html2canvas from "html2canvas"
import { Download, ImageDown, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Hint } from "@/components/ui/tooltip"
import { formatDate } from "@/lib/date"
import { CustomToast } from "@/lib/handleToast"

interface Team {
  _id: string
  name: string
  image?: string | null
}

interface BattlePreviewProps {
  battle: {
    date: string
    teamOne: Team | null
    teamTwo: Team | null
  }
}

/** La pieza que se descarga es para redes: usa la marca del sitio público, no la del panel. */
function TeamPreview({ team }: { team: Team | null }) {
  // Sin permiso del servidor de imágenes el logo no se puede descargar: se muestran las iniciales, igual que en el archivo.
  const [blocked, setBlocked] = useState(false)

  return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-noche-800 font-display text-3xl font-black text-noche-200 sm:h-28 sm:w-28">
        {team?.image && !blocked ? (
          <img src={team.image} alt="" crossOrigin="anonymous" onError={() => setBlocked(true)} className="h-full w-full object-cover" />
        ) : (
          (team?.name.slice(0, 2).toUpperCase() ?? "?")
        )}
      </div>
      <span className="w-full break-words text-center font-display text-xl font-extrabold uppercase leading-tight text-sal sm:text-2xl">
        {team?.name ?? "Por definir"}
      </span>
    </div>
  )
}

function ModalShowVersus({ battle }: BattlePreviewProps) {
  const content = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState(false)

  const download = async () => {
    if (!content.current) return
    setSaving(true)
    try {
      const canvas = await html2canvas(content.current, { backgroundColor: "#07181D", useCORS: true, scale: 2 })
      const link = document.createElement("a")
      link.download = `versus-${battle.teamOne?.name ?? "por-definir"}-${battle.teamTwo?.name ?? "por-definir"}.png`
      link.href = canvas.toDataURL("image/png")
      link.click()
    } catch {
      CustomToast.error("No se pudo generar la imagen")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog>
      <Hint label="Imagen para redes">
        <DialogTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Imagen para redes">
            <ImageDown />
          </Button>
        </DialogTrigger>
      </Hint>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Imagen del versus</DialogTitle>
          <DialogDescription>Así se verá al compartirla.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div ref={content} className="bg-noche-950 px-4 py-8 sm:px-10 sm:py-10">
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 sm:gap-8">
              <TeamPreview team={battle.teamOne} />
              <span className="font-display text-5xl font-black leading-none text-maiz-500 sm:text-7xl">VS</span>
              <TeamPreview team={battle.teamTwo} />
            </div>
            <p className="mt-8 text-center text-sm text-noche-200 first-letter:uppercase">{formatDate(battle.date, "large")}</p>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button type="button" onClick={download} disabled={saving}>
            {saving ? <Loader2 className="animate-spin" /> : <Download />}
            Descargar imagen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ModalShowVersus
