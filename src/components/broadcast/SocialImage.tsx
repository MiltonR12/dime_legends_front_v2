import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Download, Loader2 } from "lucide-react"
import type { StaffGame } from "@/app/api/broadcast/games.types"
import { lookOf } from "@/broadcast/looks"
import { SIDES, type DeskState, type HeroCard } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import FilterTabs from "@/components/admin/FilterTabs"
import { URL_API } from "@/config"
import { CustomToast } from "@/lib/handleToast"
import { Escenario } from "@/page/obs/Pantalla"
import { Escudo, IconoHeroe, Lienzo, Panel, Placa, Texto } from "@/page/obs/Lienzo"
import { minutes } from "@/page/obs/partes"

const SIZES = {
  post: { label: "Publicación", width: 1080, height: 1350 },
  story: { label: "Historia", width: 1080, height: 1920 },
} as const
type Size = keyof typeof SIZES
const SIZE_OPTIONS = (Object.keys(SIZES) as Size[]).map((value) => ({ value, label: SIZES[value].label }))

const isRemote = (url: string) => /^https?:/.test(url) && !url.startsWith(window.location.origin)

/** Copia una imagen por el servidor: sus dueños no dejan que el navegador la dibuje en un archivo. */
const copyImage = async (url: string) => {
  const response = await fetch(`${URL_API}/broadcast/image?url=${encodeURIComponent(url)}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token") ?? ""}` },
  })
  if (!response.ok) throw new Error(String(response.status))
  const blob = await response.blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

type Props = { game: StaffGame | null; desk: DeskState; heroes: Map<string, HeroCard>; onClose: () => void }

/** Resultado de una partida como imagen para publicar. */
function SocialImage({ game, desk, heroes, onClose }: Props) {
  const [size, setSize] = useState<Size>("post")
  const [copies, setCopies] = useState<Map<string, string> | null>(null)
  const [busy, setBusy] = useState(false)
  const sheet = useRef<HTMLDivElement>(null)

  const look = useMemo(() => {
    const own = lookOf(desk.designs.resultado)
    // Un archivo no puede ser transparente ni llevar video.
    return own.backdrop === "base" ? own : { ...own, backdrop: "base" as const, backgroundUrl: "" }
  }, [desk.designs.resultado])

  /** El mismo nombre que sale en la transmisión. */
  const nameOf = (row: StaffGame["players"][number]) => (desk.names === "game" && game?.source === "moonton" && row.gameName) || row.name
  const mvp = game?.players.find((row) => row.mvp)
  const portrait = mvp?.heroSlug ? heroes.get(mvp.heroSlug)?.portraitUrl : undefined

  useEffect(() => {
    if (!game) return
    let alive = true
    setCopies(null)
    const urls = [game.blue.image, game.red.image, desk.tournament.brandUrl, portrait, ...game.players.map((row) => (row.heroSlug ? heroes.get(row.heroSlug)?.iconUrl : undefined))]
    const wanted = [...new Set(urls.filter((url): url is string => Boolean(url) && isRemote(url ?? "")))]
    // Si una falla, la imagen sale sin ella.
    Promise.all(wanted.map(async (url) => [url, await copyImage(url).catch(() => "")] as const)).then((rows) => alive && setCopies(new Map(rows)))
    return () => {
      alive = false
    }
  }, [game, heroes, portrait, desk.tournament.brandUrl])

  const src = (url?: string) => (url ? (isRemote(url) ? (copies?.get(url) ?? "") : url) : "")
  const heroCopy = (slug: string | null) => {
    const hero = slug ? heroes.get(slug) : undefined
    const iconUrl = src(hero?.iconUrl)
    return hero && iconUrl ? { ...hero, iconUrl } : undefined
  }

  const download = async () => {
    if (!sheet.current || !game) return
    setBusy(true)
    try {
      const { toBlob } = await import("html-to-image")
      const { width, height } = SIZES[size]
      const blob = await toBlob(sheet.current, { width, height, pixelRatio: 1 })
      if (!blob) throw new Error("vacía")
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = `${game.blue.name}-vs-${game.red.name}-${size}.png`.replace(/[^\p{L}\p{N}.-]+/gu, "-")
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
    } catch {
      CustomToast.error("No se pudo crear la imagen")
    } finally {
      setBusy(false)
    }
  }

  const box = SIZES[size]
  const text = (value: number) => ({ "--s": value }) as CSSProperties

  return (
    <Dialog open={game !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Imagen para redes</DialogTitle>
          <DialogDescription>Usa el diseño de la pantalla Resultado.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3">
          <FilterTabs label="Tamaño" value={size} options={SIZE_OPTIONS} onChange={setSize} />
          <Escenario width={box.width} height={box.height} className="h-[min(56vh,32rem)] w-full">
            {game && copies && (
              <div ref={sheet} style={{ width: box.width, height: box.height }}>
                <Lienzo look={look} still>
                  <div className={`flex h-full flex-col gap-7 px-14 ${size === "story" ? "py-40" : "py-14"}`}>
                    <div className="flex items-center justify-center gap-6 text-center">
                      {src(desk.tournament.brandUrl) && <img src={src(desk.tournament.brandUrl)} alt="" className="h-24 max-w-[220px] object-contain" />}
                      <div className="min-w-0">
                        <Texto size={54} align="center">{desk.tournament.name}</Texto>
                        {desk.tournament.stage && <Texto size={34} align="center" className="ov-acento">{desk.tournament.stage}</Texto>}
                      </div>
                    </div>
                    {SIDES.map((side) => (
                      <Placa key={side} tone={side} className="h-[128px] shrink-0 gap-6 px-12" style={{ order: side === "blue" ? 1 : 3 }}>
                        <Escudo team={{ name: game[side].name, logoUrl: src(game[side].image) }} size={88} />
                        <Texto size={60} className="flex-1">{game[side].name}</Texto>
                        <span className="ov-t ov-num" style={text(84)}>{game.kills[side]}</span>
                      </Placa>
                    ))}
                    {SIDES.map((side) => (
                      <div key={side} className="flex justify-center gap-5" style={{ order: side === "blue" ? 2 : 4 }}>
                        {game.players.filter((row) => row.side === side).slice(0, 5).map((row, index) => (
                          <div key={index} className="w-[176px] text-center">
                            <div className="flex justify-center"><IconoHeroe hero={heroCopy(row.heroSlug)} size={104} /></div>
                            <Texto size={27} align="center" className="mt-2">{nameOf(row)}</Texto>
                            <Texto size={27} align="center" className="ov-num ov-suave">{row.kills}/{row.deaths}/{row.assists}</Texto>
                          </div>
                        ))}
                      </div>
                    ))}
                    <Panel className="flex min-h-0 flex-1 items-stretch" style={{ order: 5 }}>
                      {src(portrait) && <img src={src(portrait)} alt="" className="w-[320px] shrink-0 object-cover object-top" />}
                      <div className="flex min-w-0 flex-1 flex-col justify-center px-10 py-6">
                        <Texto size={46} className="ov-acento">Gana {game[game.winner].name}</Texto>
                        {mvp && <Texto size={76}>{nameOf(mvp)}</Texto>}
                        {mvp && <Texto size={44} className="ov-num">MVP, {mvp.kills}/{mvp.deaths}/{mvp.assists}</Texto>}
                        {game.durationSec > 0 && <Texto size={32} className="ov-suave ov-num">Duró {minutes(game.durationSec)}</Texto>}
                      </div>
                    </Panel>
                  </div>
                </Lienzo>
              </div>
            )}
          </Escenario>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
          <Button type="button" disabled={!copies || busy} onClick={download}>
            {!copies || busy ? <Loader2 className="animate-spin" /> : <Download />}
            Descargar imagen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SocialImage
