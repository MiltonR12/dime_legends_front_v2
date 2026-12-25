import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full rounded-md border border-noche-200 bg-white px-3 py-2 text-base ring-offset-white placeholder:text-noche-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-noche-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:border-noche-800 dark:bg-noche-950 dark:ring-offset-noche-950 dark:placeholder:text-noche-400 dark:focus-visible:ring-noche-300",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
