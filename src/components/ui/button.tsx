import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-noche-950 focus-visible:ring-offset-2 dark:ring-offset-noche-950 dark:focus-visible:ring-noche-300 cursor-pointer disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        default: "bg-noche-900 text-noche-50 hover:bg-noche-900/90 dark:bg-noche-50 dark:text-noche-900 dark:hover:bg-noche-50/90",
        destructive:
          "bg-red-500 text-noche-50 hover:bg-red-500/90 dark:bg-red-900 dark:text-noche-50 dark:hover:bg-red-900/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-noche-100 text-noche-900 hover:bg-noche-100/80 dark:bg-noche-800 dark:text-noche-50 dark:hover:bg-noche-800/80",
        ghost: "hover:bg-noche-100 hover:text-noche-900 dark:hover:bg-noche-800 dark:hover:text-noche-50",
        link: "text-noche-900 underline-offset-4 hover:underline dark:text-noche-50",
        form: "bg-primary text-noche-50 hover:bg-primary/70 dark:bg-primary dark:hover:bg-primary/70",
        orange: "bg-secondary text-noche-50 hover:bg-secondary/70 dark:bg-secondary dark:hover:bg-secondary/70",
        green: "bg-tertiary text-noche-50 hover:bg-tertiary/70 dark:bg-tertiary dark:hover:bg-tertiary/70",
        rose: "text-white bg-aji-500 hover:bg-aji-600 active:bg-noche-700 disabled:bg-noche-100 disabled:text-aji-400",
        redes: "text-white rounded-full border-2 hover:bg-rosePrimary/90",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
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
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
