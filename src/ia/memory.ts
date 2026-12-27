import type { SlotKind } from "@/broadcast/boxes"

/** Recorte de una captura con el personaje que alguien confirmó. */
export type Sample = {
  /** `captura:lugar`. Volver a confirmar el mismo lugar lo reemplaza. */
  id: string
  shot: string
  slot: number
  kind: SlotKind
  slug: string
  pixels: Uint8ClampedArray
  /** Los picks sin esta marca son del recorte viejo, con bandera y nombre: guardan la respuesta, pero no se comparan. */
  crop?: 2
}

const STORE = "samples"

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("dime-draft-reader", 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, mode)
      const request = work(transaction.objectStore(STORE))
      transaction.oncomplete = () => resolve(request?.result)
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    db.close()
  }
}

export const loadSamples = async (): Promise<Sample[]> => (await run<Sample[]>("readonly", (store) => store.getAll())) ?? []

export const saveSamples = (samples: Sample[]) =>
  run("readwrite", (store) => {
    for (const sample of samples) store.put(sample)
  })

export const clearSamples = () => run("readwrite", (store) => store.clear())
