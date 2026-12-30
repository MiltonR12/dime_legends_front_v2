import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DeskSelect } from "./DeskSelect"
import { SCREEN_LABEL, SCREENS, type ScreenId } from "@/broadcast/types"
import { connectObs, listScenes, OBS_URL, switchScene } from "@/ia/obs"

const SCENE_KEY = "dime-obs-scenes"
const EMPTY = "__empty__"

function sceneText(record: object, key: ScreenId): string {
  if (!(key in record)) return ""
  const value: unknown = Reflect.get(record, key)
  return typeof value === "string" ? value : ""
}

function readScenes(): Record<ScreenId, string> {
  let saved: object = {}
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SCENE_KEY) ?? "")
    if (typeof parsed === "object" && parsed !== null) saved = parsed
  } catch {
    // Sin escenas guardadas.
  }
  return Object.fromEntries(SCREENS.map((screen) => [screen, sceneText(saved, screen)])) as Record<ScreenId, string>
}

function ObsConnect() {
  const [url, setUrl] = useState(OBS_URL)
  const [password, setPassword] = useState("")
  const [connected, setConnected] = useState(false)
  const [scenes, setScenes] = useState<string[]>([])
  const [sceneMap, setSceneMap] = useState(readScenes)
  const [note, setNote] = useState("")
  const [error, setError] = useState("")

  async function connect() {
    setError("")
    try {
      await connectObs(url, password)
      setScenes(await listScenes())
      setConnected(true)
      setNote("OBS conectado en esta computadora.")
    } catch {
      setConnected(false)
      setError("No se pudo conectar. Revisa que el WebSocket de OBS esté activo.")
    }
  }

  function remember(id: ScreenId, scene: string) {
    const next = { ...sceneMap, [id]: scene }
    setSceneMap(next)
    localStorage.setItem(SCENE_KEY, JSON.stringify(next))
  }

  async function show(id: ScreenId) {
    const scene = sceneMap[id]
    if (!scene) return
    setError("")
    try {
      await switchScene(scene)
      setNote(`Escena ${scene}`)
    } catch {
      setError("No se pudo cambiar la escena.")
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-semibold text-admin-text">OBS en esta computadora</h2>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-56 flex-1 text-[13px] leading-5 text-admin-muted">
          WebSocket
          <Input value={url} onChange={(event) => setUrl(event.target.value)} className="mt-1.5" />
        </label>
        <label className="min-w-40 text-[13px] leading-5 text-admin-muted">
          Contraseña
          <Input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1.5"
          />
        </label>
        <Button type="button" onClick={connect}>
          {connected ? "Reconectar" : "Conectar"}
        </Button>
      </div>
      {connected && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {SCREENS.map((screen) => {
              const current = sceneMap[screen]
              const names = current && !scenes.includes(current) ? [current, ...scenes] : scenes
              return (
                <div key={screen} className="flex items-end gap-2">
                  <DeskSelect
                    label={SCREEN_LABEL[screen]}
                    className="min-w-0 flex-1"
                    value={current || EMPTY}
                    onChange={(next) => remember(screen, next === EMPTY ? "" : next)}
                    options={[
                      { value: EMPTY, label: "Escena" },
                      ...names.filter(Boolean).map((scene) => ({ value: scene, label: scene })),
                    ]}
                  />
                  <Button type="button" variant="outline" onClick={() => show(screen)}>
                    Mostrar
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {note && <p role="status" className="text-sm text-admin-muted">{note}</p>}
      {error && <p role="alert" className="text-sm text-admin-danger">{error}</p>}
    </section>
  )
}

export default ObsConnect
