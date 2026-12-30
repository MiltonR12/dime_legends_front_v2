import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { clearSamplesApi, getSamplesApi, saveSamplesApi, type SharedSample } from "@/app/api/broadcast/samplesApi"
import { readBoxes, saveBoxes, type Boxes } from "@/broadcast/boxes"
import type { HeroCard } from "@/broadcast/types"
import { clearSamples, loadSamples, saveSamples, type Sample } from "@/ia/memory"
import { loadRefs, type Refs } from "@/ia/reader"
import { CustomToast } from "@/lib/handleToast"

/** Lo que sabe el lector del draft: imágenes de la web, recortes aprendidos y cuadros. Lo comparten la prueba y el directo. */
export function useDraftMemory(heroes: HeroCard[]) {
  const [wanted, setWanted] = useState(false)
  const [samples, setSamples] = useState<Sample[]>([])
  /** Lo enseñado desde otras computadoras. Va aparte: ayuda a reconocer, pero no cuenta como revisado aquí. */
  const [shared, setShared] = useState<SharedSample[]>([])
  const [placed, setPlaced] = useState(readBoxes)
  const [refs, setRefs] = useState<Refs | null>(null)
  const [error, setError] = useState("")
  const ready = useRef<Promise<Sample[]> | null>(null)

  /** Se carga recién cuando hace falta: las skins pesan. */
  const load = useCallback(() => setWanted(true), [])

  useEffect(() => {
    if (!wanted || refs || !heroes.length) return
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
  }, [wanted, heroes, refs])

  useEffect(() => () => refs?.close(), [refs])

  // Llega cuando llega: sin servidor se sigue con lo guardado en este navegador.
  useEffect(() => {
    if (!wanted) return
    let alive = true
    getSamplesApi().then(
      (list) => alive && setShared(list),
      () => undefined,
    )
    return () => {
      alive = false
    }
  }, [wanted])

  const learn = useCallback((next: Sample[]) => {
    if (!next.length) return
    const ids = new Set(next.map(({ id }) => id))
    setSamples((current) => [...current.filter(({ id }) => !ids.has(id)), ...next])
    saveSamples(next).catch(() => CustomToast.warning("Lo aprendido vale solo hasta cerrar esta página: el navegador no dejó guardarlo."))
  }, [])

  /** Manda lo aprendido al servidor, para reconocerlo también en otras computadoras. */
  const share = useCallback((next: Sample[]) => {
    if (next.length) saveSamplesApi(next).catch(() => CustomToast.warning("Lo aprendido quedó solo en este navegador: no se pudo guardar en el servidor."))
  }, [])

  const forget = useCallback(() => {
    ready.current = Promise.resolve([])
    setSamples([])
    setShared((list) => list.filter(({ mine }) => !mine))
    clearSamplesApi().catch(() => CustomToast.error("No se pudo borrar lo aprendido en el servidor."))
    clearSamples().catch(() => CustomToast.error("El navegador no dejó borrar lo aprendido."))
  }, [])

  const place = useCallback((shape: string, boxes: Boxes) => {
    setPlaced((current) => {
      const next = { ...current, [shape]: boxes }
      saveBoxes(next)
      return next
    })
  }, [])

  const known = useMemo(() => {
    const own = new Set(samples.map(({ id }) => id))
    return [...shared.filter(({ id }) => !own.has(id)), ...samples]
  }, [samples, shared])

  return { refs, error, samples, shared, known, placed, ready, load, learn, share, forget, place }
}

export type DraftMemory = ReturnType<typeof useDraftMemory>
