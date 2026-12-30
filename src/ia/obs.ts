import OBSWebSocket from "obs-websocket-js"
import { wait } from "./wait"

export const OBS_URL = "ws://127.0.0.1:4455"
/** Sin respuesta en este tiempo se da por perdida: una llamada a medias no termina sola si OBS se cierra. */
const TIMEOUT = 8000

let client: OBSWebSocket | null = null
let access: { url: string; password: string } | null = null

function sceneName(scene: unknown): string | null {
  if (typeof scene !== "object" || scene === null || !("sceneName" in scene)) return null
  return typeof scene.sceneName === "string" ? scene.sceneName : null
}

const limited = <T>(task: Promise<T>): Promise<T> =>
  Promise.race([
    task,
    wait(TIMEOUT).then(() => {
      throw new Error("OBS no respondió.")
    }),
  ])

export async function connectObs(url: string, password: string): Promise<void> {
  const before = client
  client = null
  // La conexión anterior podía estar ya cerrada.
  await before?.disconnect().catch(() => undefined)
  const next = new OBSWebSocket()
  await limited(next.connect(url, password))
  next.on("ConnectionClosed", () => {
    if (client === next) client = null
  })
  client = next
  access = { url, password }
}

/** Vuelve a entrar con los últimos datos que funcionaron. */
export async function reconnectObs(): Promise<void> {
  if (access) await connectObs(access.url, access.password)
}

export function obsConnected() {
  return client != null
}

/** Fuentes que nunca son el juego. Leer la del navegador sería leer nuestra propia pantalla. */
const NOT_GAME = /^(browser_source|text_|color_source|image_source|slideshow|wasapi_|coreaudio_|pulse_|alsa_|jack_|sndio_)/

/** Fuentes de OBS donde puede estar el juego. */
export async function listGameSources(): Promise<string[]> {
  if (!client) return []
  const { inputs } = await limited(client.call("GetInputList"))
  return inputs.flatMap(({ inputName, inputKind }) =>
    typeof inputName === "string" && !(typeof inputKind === "string" && NOT_GAME.test(inputKind)) ? [inputName] : [],
  )
}

export async function listScenes(): Promise<string[]> {
  if (!client) return []
  const result = await limited(client.call("GetSceneList"))
  return result.scenes.flatMap((scene) => {
    const name = sceneName(scene)
    return name ? [name] : []
  })
}

/** Imagen de una fuente. Solo se pide el ancho: así OBS conserva la forma de la pantalla. */
export async function captureSource(sourceName: string): Promise<string> {
  if (!client) throw new Error("OBS no está conectado.")
  const result = await limited(
    client.call("GetSourceScreenshot", { sourceName, imageFormat: "jpg", imageWidth: 1920, imageCompressionQuality: 90 }),
  )
  return result.imageData
}

export async function switchScene(sceneName: string): Promise<void> {
  if (!client) throw new Error("OBS no está conectado.")
  await limited(client.call("SetCurrentProgramScene", { sceneName }))
}
