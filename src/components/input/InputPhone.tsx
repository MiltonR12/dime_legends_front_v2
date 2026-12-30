import { ErrorMessage, useField } from 'formik'
import { cn } from '@/lib/utils'
import { PhoneInput } from '../ui/phone-input';
import { Users } from 'lucide-react';

interface Props extends React.HtmlHTMLAttributes<HTMLInputElement> {
  label: string
  name: string
  type?: "text" | "email" | "password" | "number" | "date" | "file" | "checkbox" | "radio" | "time"
  placeholder?: string
  disabled?: boolean
  required?: boolean
  variant?: "default" | "error" | "success" | "warning" | "outline"
  icon?: React.ReactNode
}

function InputPhone({
  label,
  name,
  placeholder,
  className,
  required,
  disabled,
  icon = <Users className="h-4 w-4 text-aji-400" />,
  variant = "default",
}: Props) {

  const [, meta, helpers] = useField(name)
  const { value } = meta
  const { setValue } = helpers

  const variantClasses = {
    default: "bg-noche-800/50 rounded-lg border-noche-600 focus:ring-aji-500",
    error: "bg-red-50 border-red-500 focus:ring-red-500",
    success: "bg-green-50 border-green-500 focus:ring-green-500",
    warning: "bg-yellow-50 border-yellow-500 focus:ring-yellow-500",
    outline: "text-sal"
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        {icon}
        <label htmlFor={name} className="text-white font-medium">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      </div>
      <div className="relative">
        <PhoneInput
          id={name}
          name={name}
          placeholder={placeholder}
          defaultCountry="BO"
          value={value ? String(value) : ""}
          onChange={setValue}
          required={required}
          disabled={disabled}
          autoComplete="tel"
          aria-invalid={!!(meta.touched && meta.error)}
          className={cn(
            "text-xl w-full outline-none",
            variantClasses[variant],
            className
          )}
        />
      </div>
      <div className="h-3">
        <ErrorMessage name={name}>
          {msg => <span className="text-red-500 text-sm">{msg}</span>}
        </ErrorMessage>
      </div>
    </div>
  )
}

export default InputPhone
