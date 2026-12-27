import { useState } from "react"
import { Copy, ExternalLink, Loader2, QrCode, TriangleAlert } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import type { MatchRoom, RoomStatus } from "@/app/api/broadcast/games.types"
import type { DeskState } from "@/broadcast/types"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useCreateRoom, useRoom } from "@/hooks/broadcast"
import { CustomToast } from "@/lib/handleToast"

const STEP: Record<RoomStatus, { short: string; title: string; text: string }> = {
  create: {
    short: "Sala sin abrir",
    title: "Abre la sala en el juego",
    text: "Quien dirige la sala escanea este código con la cámara del celular donde tiene Mobile Legends. El juego se abre y crea la sala.",
  },
  room: {
    short: "Sala abierta",
    title: "Que entren los jugadores",
    text: "La sala ya está abierta. Este código y este enlace ahora sirven para entrar: compártelos con los dos equipos.",
  },
  battle: {
    short: "En juego",
    title: "Se está jugando",
    text: "Cuando la partida termine, trae el resultado desde Cierre. No hace falta copiar ningún ID.",
  },
  result: {
    short: "Sala terminada",
    title: "La partida terminó",
    text: "Trae el resultado desde Cierre para revisarlo y guardarlo.",
  },
  closed: {
    short: "Sala cerrada",
    title: "Esta sala ya no sirve",
    text: "Se cerró en el juego o venció. Crea otra para este cruce.",
  },
  unknown: {
    short: "Sala",
    title: "Mobile Legends no responde ahora",
    text: "Seguimos intentando. Si tarda, juega en una sala normal y escribe el resultado a mano en Cierre.",
  },
}

const copy = (text: string) =>
  navigator.clipboard
    .writeText(text)
    .then(() => CustomToast.info("Enlace copiado"))
    .catch(() => CustomToast.error("No se pudo copiar el enlace"))

function RoomSteps({ room }: { room: MatchRoom }) {
  const { title, text } = STEP[room.status]
  const link = room.status === "create" || room.status === "room" ? room.url : null
  return (
    <div className="space-y-5">
      <div aria-live="polite" className="space-y-1">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-admin-text">
          {(room.status === "closed" || room.status === "unknown") && <TriangleAlert className="h-4 w-4 shrink-0 text-admin-warning" aria-hidden />}
          {title}
        </h3>
        <p className="text-sm leading-6 text-admin-muted">{text}</p>
      </div>
      {link && (
        <>
          {/* Negro sobre blanco y con margen: muchas cámaras no leen un código con los colores al revés. */}
          <div className="mx-auto w-full max-w-64 rounded-md bg-white p-2">
            <QRCodeSVG value={link} level="M" marginSize={4} size={256} title={`Código QR de la sala ${room.name}`} className="h-auto w-full" />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" onClick={() => copy(link)}><Copy /> Copiar enlace</Button>
            {/* Solo donde se puede abrir el juego: en la computadora no lleva a ningún lado. */}
            <Button asChild variant="outline" className="hidden [@media(pointer:coarse)]:inline-flex">
              <a href={link} target="_blank" rel="noreferrer"><ExternalLink /> Abrir en este celular</a>
            </Button>
          </div>
        </>
      )}
      <p className="break-all text-center text-[13px] text-admin-muted">ID de la sala: <span className="select-all text-admin-text">{room.id}</span></p>
    </div>
  )
}

/** Crea la sala del cruce sin salir del panel y muestra cómo entrar. */
function RoomButton({ id, desk }: { id: string; desk: DeskState }) {
  const [open, setOpen] = useState(false)
  // `undefined`: no se pudo saber. Crear otra ahí perdería la sala de una partida en curso.
  const { data: room, isFetching, refetch } = useRoom(id, desk)
  const create = useCreateRoom(id, desk)
  const { blue, red } = desk.teams
  const ready = Boolean(blue.teamId && red.teamId)
  const unsure = room === undefined

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={!ready || (unsure && isFetching)}
        onClick={() => {
          setOpen(true)
          if (unsure) void refetch()
          else if (!room && !create.isPending) create.mutate()
        }}
      >
        <QrCode /> {room ? STEP[room.status].short : unsure && ready && !isFetching ? "Ver sala" : "Crear sala"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sala del juego</DialogTitle>
            <DialogDescription className="break-words">{blue.name} vs {red.name}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            {create.isPending || (unsure && isFetching) ? (
              <p role="status" className="flex min-h-72 items-center justify-center gap-2 text-sm text-admin-muted">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {create.isPending ? "Creando la sala en Mobile Legends" : "Buscando la sala"}
              </p>
            ) : room ? (
              <RoomSteps room={room} />
            ) : (
              <p className="text-sm leading-6 text-admin-muted">
                {unsure
                  ? "No se pudo revisar si este cruce ya tiene una sala. Comprueba tu conexión e inténtalo de nuevo."
                  : create.isError
                    ? "No se pudo crear la sala. Inténtalo de nuevo, o juega en una sala normal y escribe el resultado a mano en Cierre."
                    : "Este cruce todavía no tiene una sala."}
              </p>
            )}
          </DialogBody>
          <DialogFooter>
            {unsure ? (
              <Button type="button" disabled={isFetching} onClick={() => refetch()}>Intentar de nuevo</Button>
            ) : !create.isPending && room?.status !== "battle" && room?.status !== "result" && (
              <Button type="button" variant={room && room.status !== "closed" ? "ghost" : "default"} onClick={() => create.mutate()}>
                {room ? "Crear otra sala" : create.isError ? "Intentar de nuevo" : "Crear sala"}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default RoomButton
