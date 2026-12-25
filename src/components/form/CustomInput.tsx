import { Field, ErrorMessage, useField } from 'formik'
import { cn } from '@/lib/utils'
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useState } from 'react';
import { Users } from 'lucide-react';

interface Props extends React.HtmlHTMLAttributes<HTMLInputElement> {
  label: string
  name: string
  type?: "text" | "email" | "password" | "number" | "date" | "file" | "checkbox" | "radio" | "time"
  placeholder?: string
  disabled?: boolean
  required?: boolean
  autoComplete?: string
  variant?: "default" | "error" | "success" | "warning" | "outline" | "dark"
  icon?: React.ReactNode | null
}

function CustomInput({
  label,
  name,
  placeholder,
  className,
  required,
  type = "text",
  variant = "default",
  icon = <Users className="h-4 w-4 text-aji-400" />,
  ...args
}: Props) {

  const [isVisible, setIsVisible] = useState(false)
  const [, meta] = useField(name)
  const panel = variant === "dark"

  const variantClasses = {
    default: "bg-noche-800/50 rounded-lg border-noche-600 focus:ring-aji-500",
    error: "bg-red-50 border-red-500 focus:ring-red-500",
    success: "bg-green-50 border-green-500 focus:ring-green-500",
    warning: "bg-yellow-50 border-yellow-500 focus:ring-yellow-500",
    outline: "min-h-12 border-2 border-noche-700 bg-noche-900 text-sal placeholder:text-noche-400 focus:border-aji-500",
    dark: "h-10 rounded-md border border-admin-border-strong bg-admin-input px-3 text-base text-admin-text duration-150 placeholder:text-admin-muted/80 hover:border-admin-muted/60 focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/40 aria-[invalid=true]:border-admin-danger disabled:opacity-60 md:h-9 md:text-sm"
  }

  return (
    <div className={cn("flex flex-col gap-2", panel && "min-w-0 gap-1.5")}>
      <div className="flex items-center gap-2">
        {!panel && icon}
        <label htmlFor={args.id ?? name} className={cn("font-medium text-white", panel && "text-sm leading-5 text-admin-text")}>
          {label}
          {required && <span className={panel ? "text-admin-muted" : "text-red-500"}>{panel ? " *" : "*"}</span>}
        </label>
      </div>
      <div className="relative">
        <Field
          id={name}
          name={name}
          type={type === "password" ? (isVisible ? "text" : "password") : type}
          placeholder={placeholder}
          required={required}
          aria-invalid={!!(meta.touched && meta.error)}
          className={cn(
            "px-4 py-2 text-xl w-full outline-none transition-all",
            variantClasses[variant],
            className
          )}
          {...args}
        />
        {type === "password" && (
          <button
            type="button"
            aria-label={isVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onClick={() => setIsVisible(!isVisible)}
            className="absolute top-1/2 transform right-5 -translate-y-1/2"
          >
            {isVisible ? <FaEyeSlash className="text-xl" /> : <FaEye className="text-xl" />}
          </button>
        )}
      </div>
      <div className={panel ? "empty:hidden" : "h-3"}>
        <ErrorMessage name={name}>
          {msg => <span className={panel ? "text-[13px] leading-5 text-admin-danger" : "text-red-500 text-sm"}>{msg}</span>}
        </ErrorMessage>
      </div>
    </div>
  )
}

export default CustomInput
