"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

import { cn } from "@/lib/utils"

const TooltipProvider = TooltipPrimitive.Provider
const Tooltip = TooltipPrimitive.Root
const TooltipTrigger = TooltipPrimitive.Trigger

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 6, collisionPadding = 8, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={cn(
        "z-[60] max-w-64 rounded-md border border-admin-border-strong bg-admin-row px-2.5 py-1.5 text-xs leading-4 text-admin-text shadow-lg shadow-black/30 duration-100 animate-in fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
        className
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

type HintProps = {
  label: React.ReactNode
  /** Atajo de teclado que se muestra junto al texto. */
  keys?: string
  side?: "top" | "right" | "bottom" | "left"
  children: React.ReactElement
}

/** Tooltip de una linea para botones que solo tienen icono. El boton necesita su propio aria-label. */
function Hint({ label, keys, side = "top", children }: HintProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side}>
        <span className="flex items-center gap-2">
          {label}
          {keys && <kbd className="rounded border border-admin-border-strong px-1 font-sans text-[11px] text-admin-muted">{keys}</kbd>}
        </span>
      </TooltipContent>
    </Tooltip>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, Hint }
