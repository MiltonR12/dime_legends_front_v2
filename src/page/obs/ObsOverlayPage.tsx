import { useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useParams } from "react-router-dom"
import { useDeskFeed, useHeroes, useScreenBattles } from "@/broadcast/feed"
import { isScreen } from "@/broadcast/types"
import { Escenario, Pantalla } from "./Pantalla"

/** Lo que se carga en OBS: sin `screen` sigue lo que la mesa pone al aire; con él, esa pantalla fija. */
function ObsOverlayPage() {
  const { id = "", screen } = useParams()
  const fixed = isScreen(screen) ? screen : null
  const known = !screen || fixed !== null
  const { state, missing } = useDeskFeed(id, known)
  const heroes = useHeroes()
  const battles = useScreenBattles(id, known)

  useEffect(() => {
    const nodes = [document.documentElement, document.body, document.getElementById("root")]
    nodes.forEach((node) => node?.style.setProperty("background", "transparent"))
    return () => nodes.forEach((node) => node?.style.removeProperty("background"))
  }, [])

  if (!known || (missing && !state)) {
    return (
      <main className="grid h-screen place-items-center text-white">
        {known ? "La mesa todavía no está abierta" : "Pantalla desconocida"}
      </main>
    )
  }
  if (!state) return null

  // Una pestaña de OBS sin actualizar puede recibir una pantalla que todavía no conoce.
  const shown = fixed ?? (isScreen(state.activeOverlay) ? state.activeOverlay : null)
  return (
    <Escenario className="h-screen w-screen">
      <AnimatePresence mode="wait" initial={false}>
        {shown && (
          <motion.div key={shown} className="h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Pantalla screen={shown} state={state} heroes={heroes.map} battles={battles} />
          </motion.div>
        )}
      </AnimatePresence>
    </Escenario>
  )
}

export default ObsOverlayPage
