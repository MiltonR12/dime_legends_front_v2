import * as React from "react"

type FocusHandlers = {
  onOpenAutoFocus?: (event: Event) => void
  onCloseAutoFocus?: (event: Event) => void
}

/**
 * Al cerrar una ventana, el foco vuelve a lo que la abrió. Radix solo lo hace cuando
 * la ventana tiene su propio Trigger; aquí muchas se abren por estado o desde un menú.
 */
export function useReturnFocus({ onOpenAutoFocus, onCloseAutoFocus }: FocusHandlers) {
  const origin = React.useRef<HTMLElement | null>(null)

  return {
    onOpenAutoFocus: (event: Event) => {
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
      // La opción del menú desaparece al cerrarse: se vuelve al botón que abrió ese menú.
      const opener = active?.closest('[role="menu"]')?.getAttribute("aria-labelledby")
      origin.current = opener ? document.getElementById(opener) : active
      onOpenAutoFocus?.(event)
    },
    onCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event)
      if (event.defaultPrevented) return
      const saved = origin.current
      const target = saved?.isConnected && saved !== document.body ? saved : document.getElementById("contenido")
      if (!target) return
      event.preventDefault()
      target.focus({ preventScroll: true })
    },
  }
}
