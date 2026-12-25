"use client"

import { CheckCircle2, CircleAlert, Info, TriangleAlert } from "lucide-react"

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"
import { useToast } from "@/components/ui/use-toast"

const ICON = {
  default: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  destructive: CircleAlert,
}

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider label="Aviso">
      {toasts.map(({ id, title, description, action, variant, ...props }) => {
        const Icon = ICON[variant ?? "default"]
        return (
          <Toast key={id} variant={variant} {...props}>
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--aviso))]" aria-hidden />
            <div className="grid min-w-0 gap-0.5">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport label="Avisos ({hotkey})" />
    </ToastProvider>
  )
}
