import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import ModalDelete from "@/components/modals/ModalDelete"
import { useSidebar } from "@/components/ui/sidebar"

/** Con cambios sin guardar, pregunta antes de seguir un enlace del sitio o de cerrar la pestaña. */
function UnsavedGuard({ dirty }: { dirty: boolean }) {
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()
  const [target, setTarget] = useState<string | null>(null)

  useEffect(() => {
    if (!dirty) return

    const onUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest("a") : null
      if (!link?.href || link.target === "_blank" || link.origin !== window.location.origin) return
      if (link.pathname === window.location.pathname) return
      event.preventDefault()
      // Un menú desplegable abierto se cierra solo al elegir; aquí se detuvo esa elección.
      if (link.closest('[role="menu"]')) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
      setTarget(`${link.pathname}${link.search}${link.hash}`)
    }

    window.addEventListener("beforeunload", onUnload)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("beforeunload", onUnload)
      document.removeEventListener("click", onClick, true)
    }
  }, [dirty])

  return (
    <ModalDelete
      isOpen={target !== null}
      onClose={() => {
        setTarget(null)
        // En el celular el enlace estaba en el menú: seguir editando vuelve al formulario, no al menú.
        setOpenMobile(false)
      }}
      onSuccess={() => {
        const to = target
        setTarget(null)
        if (to) navigate(to)
      }}
      title="¿Salir sin guardar?"
      description="Los cambios que hiciste en esta página se perderán."
      confirmLabel="Descartar y salir"
      cancelLabel="Seguir editando"
    />
  )
}

export default UnsavedGuard
