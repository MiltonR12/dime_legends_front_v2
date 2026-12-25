import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => (
    <textarea
      className={cn(
        "flex min-h-24 w-full px-3 py-2 leading-6 rounded-md border border-admin-border-strong bg-admin-input text-base text-admin-text transition-colors duration-150 placeholder:text-admin-muted/80 hover:border-admin-muted/60 focus-visible:border-admin-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent/40 aria-[invalid=true]:border-admin-danger disabled:cursor-not-allowed disabled:opacity-60 md:text-sm",
        className
      )}
      ref={ref}
      {...props}
    />
  )
)
Textarea.displayName = "Textarea"

export { Textarea }
