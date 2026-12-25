import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium leading-4",
  {
    variants: {
      variant: {
        default: "border-admin-border-strong bg-admin-row text-admin-text",
        secondary: "border-transparent bg-admin-row text-admin-muted",
        destructive: "border-admin-danger/30 bg-admin-danger/10 text-admin-danger",
        outline: "border-admin-border-strong text-admin-muted",
        success: "border-admin-success/30 bg-admin-success/10 text-admin-success",
        warning: "border-admin-warning/30 bg-admin-warning/10 text-admin-warning",
        accent: "border-admin-accent/40 bg-admin-accent/10 text-admin-accent-text",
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
