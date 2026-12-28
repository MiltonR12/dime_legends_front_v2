import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { cellsOf, defaultBoxes, readBoxes, saveBoxes, shapeOf, SLOTS, type Boxes } from "@/broadcast/boxes"
import type { HeroCard } from "@/broadcast/types"
import { clearSamplesApi, getSamplesApi, saveSamplesApi, type SharedSample } from "@/app/api/broadcast/samplesApi"
import { clearSamples, loadSamples, saveSamples, type Sample } from "@/ia/memory"
import { judgeShot, loadImage, loadRefs, scanShot, type Reading, type Refs, type Scan } from "@/ia/reader"
import { CustomToast } from "@/lib/handleToast"

const KINDS = SLOTS.map(({ kind }) => kind)
const MAX_BYTES = 20 * 1024 * 1024

export type Shot = {
  /** Huella del archivo: la misma captura siempre da la misma, aunque cambie de nombre. */
  id: string
  name: string
  url: string
  image: HTMLImageElement
  /** Forma de la pantalla: decide qué zonas usa. */
  shape: string
  scans: Scan[] | null
  /** Los cuadros se movieron después de leerla. */
  stale: boolean
  /** Quién estaba de verdad en cada lugar ya revisado. */
  truth: (string | undefined)[]
}

/** Resultado de las capturas revisadas. `wrong` es lo grave: lo dio por reconocido y era otro. */
export type Tally = { total: number; good: number; missed: number; wrong: number }

const fingerprint = async (file: File) => {
  const hash = await crypto.subtle.digest("SHA-256", await file.arrayBuffer())
  return [...new Uint8Array(hash)].slice(0, 12).map((byte) => byte.toString(16).padStart(2, "0")).join("")
}

/**
 * Cuenta lo ya revisado. Lo que no se reconoció falla aunque nadie haya dicho quién era: sin eso, aceptar
 * solo los reconocidos daría siempre un resultado perfecto. `now` fija qué lugares entran, para poder comparar.
 */
export function tallyOf(shots: Shot[], now: Map<string, Reading[]>, readings = now): Tally {
  const tally = { total: 0, good: 0, missed: 0, wrong: 0 }
  for (const shot of shots) {
    const [current, read] = [now.get(shot.id), readings.get(shot.id)]
    if (!current || !read || shot.truth.every((truth) => truth === undefined)) continue
    shot.truth.forEach((truth, slot) => {
      if (truth === undefined && current[slot].status !== "unknown") return
      tally.total++
      if (read[slot].status === "unknown") tally.missed++
      else if (read[slot].slug === truth) tally.good++
      else tally.wrong++
    })
  }
  return tally
}

const samplesOf = (shot: Pick<Shot, "id" | "truth">, scans: Scan[], slots: number[]): Sample[] =>
  slots.flatMap((slot) => {
    const slug = shot.truth[slot]
    // Un fondo liso no enseña nada.
    if (slug === undefined || scans[slot].flat) return []
    return [{ id: `${shot.id}:${slot}`, shot: shot.id, slot, kind: KINDS[slot], slug, pixels: scans[slot].pixels, crop: 3 }]
  })

export function useDetectLab(heroes: HeroCard[], open: boolean) {
  const [shots, setShots] = useState<Shot[]>([])
  const [samples, setSamples] = useState<Sample[]>([])
  /** Lo enseñado desde otras computadoras. Va aparte: ayuda a reconocer, pero no cuenta como revisado aquí. */
  const [shared, setShared] = useState<SharedSample[]>([])
  const [placed, setPlaced] = useState(readBoxes)
  const [refs, setRefs] = useState<Refs | null>(null)
  const [error, setError] = useState("")
  const ready = useRef<Promise<Sample[]> | null>(null)

  useEffect(() => {
    if (!open || refs || !heroes.length) return
    let alive = true
    setError("")
    ready.current ??= loadSamples().catch(() => [])
    Promise.all([loadRefs(heroes), ready.current])
      .then(([nextRefs, saved]) => {
        if (!alive) return nextRefs.close()
        setRefs(nextRefs)
        setSamples((current) => (current.length ? current : saved))
      })
      .catch((caught) => alive && setError(caught instanceof Error ? caught.message : "No se pudo preparar la detección."))
    return () => {
      alive = false
    }
  }, [open, heroes, refs])

  useEffect(() => () => refs?.close(), [refs])

  // Llega cuando llega: sin servidor se sigue con lo guardado en este navegador.
  useEffect(() => {
    if (!open) return
    let alive = true
    getSamplesApi().then(
      (list) => alive && setShared(list),
      () => undefined,
    )
    return () => {
      alive = false
    }
  }, [open])

  const learn = useCallback((next: Sample[]) => {
    if (!next.length) return
    const ids = new Set(next.map(({ id }) => id))
    setSamples((current) => [...current.filter(({ id }) => !ids.has(id)), ...next])
    saveSamples(next).catch(() => CustomToast.warning("Lo aprendido vale solo hasta cerrar esta página: el navegador no dejó guardarlo."))
  }, [])

  // Lee de a una las capturas nuevas y las que quedaron con cuadros viejos.
  const pending = shots.find((shot) => shot.stale)
  const shape = pending?.shape ?? ""
  const boxes = useMemo(() => placed[shape] ?? defaultBoxes(shape), [placed, shape])
  useEffect(() => {
    if (!pending || !refs) return
    const control = new AbortController()
    const { id, image } = pending
    scanShot(image, cellsOf(boxes, image.naturalWidth / image.naturalHeight), SLOTS, refs, control.signal).then(
      (scans) => scans && setShots((list) => list.map((shot) => (shot.id === id ? { ...shot, scans, stale: false } : shot))),
      () => setError("No se pudo leer la captura."),
    )
    return () => control.abort()
    // Marcar un lugar crea otro objeto `pending`, pero no obliga a empezar de nuevo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending?.id, boxes, refs])

  // Con los cuadros en otro sitio, los lugares ya revisados se aprenden con el recorte nuevo.
  const learned = useRef(new WeakSet<Scan[]>())
  useEffect(() => {
    for (const shot of shots) {
      if (!shot.scans || shot.stale || learned.current.has(shot.scans)) continue
      learned.current.add(shot.scans)
      learn(samplesOf(shot, shot.scans, SLOTS.map((_, slot) => slot)))
    }
  }, [shots, learn])

  const urls = useRef(new Set<string>())
  useEffect(() => {
    const all = urls.current
    return () => all.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  async function add(files: File[]) {
    const known = new Set(shots.map(({ id }) => id))
    const saved = (await ready.current) ?? []
    const next: Shot[] = []
    let rejected = 0
    for (const file of files) {
      if (!file.type.startsWith("image/") || file.size > MAX_BYTES) {
        rejected++
        continue
      }
      const id = await fingerprint(file)
      if (known.has(id)) continue
      known.add(id)
      const url = URL.createObjectURL(file)
      const image = await loadImage(url)
      if (!image) {
        URL.revokeObjectURL(url)
        rejected++
        continue
      }
      urls.current.add(url)
      const before = new Map([...saved, ...samples].filter(({ shot }) => shot === id).map(({ slot, slug }) => [slot, slug]))
      next.push({ id, name: file.name, url, image, shape: shapeOf(image.naturalWidth, image.naturalHeight), scans: null, stale: true, truth: SLOTS.map((_, slot) => before.get(slot)) })
    }
    if (rejected) CustomToast.error(rejected === 1 ? "Un archivo no es una imagen o pesa más de 20 MB." : `${rejected} archivos no son imágenes o pesan más de 20 MB.`)
    setShots((list) => [...list, ...next.filter(({ id }) => !list.some((shot) => shot.id === id))])
    return next[0]
  }

  function remove(id: string) {
    const shot = shots.find((item) => item.id === id)
    if (!shot) return
    URL.revokeObjectURL(shot.url)
    urls.current.delete(shot.url)
    setShots((list) => list.filter((item) => item !== shot))
  }

  /** Solo vuelve a leer las capturas de esa forma: lo aprendido con las demás sigue valiendo. */
  function place(shape: string, boxes: Boxes) {
    const next = { ...placed, [shape]: boxes }
    setPlaced(next)
    saveBoxes(next)
    setShots((list) => list.map((shot) => (shot.shape === shape ? { ...shot, stale: true } : shot)))
  }

  /** Anota quién estaba en cada lugar y aprende esos recortes. */
  function review(shot: Shot, answers: Map<number, string>) {
    if (!shot.scans) return
    const truth = shot.truth.map((old, slot) => answers.get(slot) ?? old)
    setShots((list) => list.map((item) => (item.id === shot.id ? { ...item, truth } : item)))
    learn(samplesOf({ id: shot.id, truth }, shot.scans, [...answers.keys()]))

    // Al servidor va solo lo que el lector no sabía por su cuenta, y lo que corrige una respuesta anterior.
    const plain = readings.plain.get(shot.id)
    const lessons = [...answers].flatMap(([slot, slug]) => {
      const known = plain?.[slot].status === "sure" && plain[slot].slug === slug
      const changed = shot.truth[slot] !== undefined && shot.truth[slot] !== slug
      return known && !changed ? [] : [slot]
    })
    const next = samplesOf({ id: shot.id, truth }, shot.scans, lessons)
    if (next.length) saveSamplesApi(next).catch(() => CustomToast.warning("Lo aprendido quedó solo en este navegador: no se pudo guardar en el servidor."))
  }

  function forget() {
    ready.current = Promise.resolve([])
    setSamples([])
    setShared((list) => list.filter(({ mine }) => !mine))
    clearSamplesApi().catch(() => CustomToast.error("No se pudo borrar lo aprendido en el servidor."))
    setShots((list) => list.map((shot) => ({ ...shot, truth: shot.truth.map(() => undefined) })))
    clearSamples().catch(() => CustomToast.error("El navegador no dejó borrar lo aprendido."))
  }

  // Una captura nunca se compara con sus propios recortes: siempre acertaría y la prueba no diría nada.
  const readings = useMemo(() => {
    const read = (shot: Shot, memory: Sample[]) => (shot.scans ? judgeShot(shot.scans, memory) : [])
    const done = shots.filter(({ scans }) => scans)
    const own = new Set(samples.map(({ id }) => id))
    const memory = [...shared.filter(({ id }) => !own.has(id)), ...samples]
    return {
      now: new Map(done.map((shot) => [shot.id, read(shot, memory.filter((sample) => sample.shot !== shot.id))])),
      plain: new Map(done.map((shot) => [shot.id, read(shot, [])])),
    }
  }, [shots, samples, shared])

  return { shots, samples, shared, placed, readings, error, loading: !refs && !error, add, remove, place, review, forget }
}
