import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent focus-visible:ring-offset-2 focus-visible:ring-offset-admin-bg disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-admin-primary text-admin-on-primary hover:bg-admin-primary-hover",
        destructive: "bg-admin-danger-fill text-white hover:bg-admin-danger-fill/85",
        "destructive-outline":
          "border border-admin-danger/40 bg-transparent text-admin-danger hover:border-admin-danger/70 hover:bg-admin-danger/10",
        outline: "border border-admin-border-strong bg-transparent text-admin-text hover:bg-admin-row",
        secondary: "bg-admin-row text-admin-text hover:bg-admin-border",
        ghost: "text-admin-muted hover:bg-admin-row hover:text-admin-text data-[state=open]:bg-admin-row data-[state=open]:text-admin-text",
        link: "text-admin-accent-text underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 md:h-9 md:px-3.5",
        sm: "h-9 px-3 text-[13px] md:h-8 md:px-2.5",
        lg: "h-11 px-6",
        icon: "h-10 w-10 md:h-9 md:w-9",
        "icon-sm": "h-9 w-9 md:h-8 md:w-8",
        none: "h-auto w-auto p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return <Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
