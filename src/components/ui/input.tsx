import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full px-3 file:border-0 file:bg-transparent file:text-sm file:font-medium md:h-9 rounded-md border border-admin-border-strong bg-admin-input text-base text-admin-text transition-colors duration-150 placeholder:text-admin-muted/80 hover:border-admin-muted/60 focus-visible:border-admin-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent/40 aria-[invalid=true]:border-admin-danger disabled:cursor-not-allowed disabled:opacity-60 md:text-sm",
        className
      )}
      ref={ref}
      {...props}
    />
  )
)
Input.displayName = "Input"

export { Input }
