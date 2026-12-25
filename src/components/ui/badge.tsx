import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border border-noche-200 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-noche-950 focus:ring-offset-2 dark:border-noche-800 dark:focus:ring-noche-300",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-noche-900 text-noche-50 hover:bg-noche-900/80 dark:bg-noche-50 dark:text-noche-900 dark:hover:bg-noche-50/80",
        secondary:
          "border-transparent bg-noche-100 text-noche-900 hover:bg-noche-100/80 dark:bg-noche-800 dark:text-noche-50 dark:hover:bg-noche-800/80",
        destructive:
          "border-transparent bg-red-500 text-noche-50 hover:bg-red-500/80 dark:bg-red-900 dark:text-noche-50 dark:hover:bg-red-900/80",
        outline: "text-noche-950 dark:text-noche-50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
