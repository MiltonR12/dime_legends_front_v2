let clock: Worker | null = null
let last = 0
const waiting = new Map<number, () => void>()

/** Espera que no se alarga aunque la página quede tapada por OBS o por el emulador. */
export function wait(ms: number, signal?: AbortSignal): Promise<void> {
  if (!clock) {
    clock = new Worker(new URL("./timer.worker.ts", import.meta.url), { type: "module" })
    clock.onmessage = ({ data }: MessageEvent<number>) => waiting.get(data)?.()
  }
  const id = ++last
  return new Promise((resolve) => {
    const end = () => {
      waiting.delete(id)
      signal?.removeEventListener("abort", end)
      resolve()
    }
    if (signal?.aborted) return resolve()
    waiting.set(id, end)
    signal?.addEventListener("abort", end)
    clock?.postMessage({ id, ms })
  })
}
