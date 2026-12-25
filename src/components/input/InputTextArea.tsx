import { cn } from "@/lib/utils"
import { ErrorMessage, Field, type FieldProps } from "formik"
import { Label } from "../ui/label"

type Props = {
  label: string
  name: string
  placeholder?: string
  required?: boolean
  className?: string
  labelClassName?: string
  disabled?: boolean
  variant?: "default" | "outline"
}

function InputTextArea({ label, name, placeholder, required, className, labelClassName, disabled, variant = "default" }: Props) {

  const variantClasses = {
    default: "bg-noche-800/50 rounded-lg",
    outline: "bg-transparent text-white border-b border-noche-300 focus:ring-noche-500 border-opacity-80 border-dashed"
  }

  return (
    <div className='flex flex-col gap-2' >
      <Label htmlFor={name} className={cn('font-semibold text-xl text-white', labelClassName)} >
        {label} {required && <span className='text-red-500' >*</span>}
      </Label>

      <Field name={name} >
        {({ field }: FieldProps<string>) => (
          <textarea
            id={name}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={
              cn(
                "px-4 py-2 text-xl  outline-none",
                variantClasses[variant],
                className
              )}
            {...field}
          />
        )}
      </Field>

      <div className='h-5' >
        <ErrorMessage name={name} >
          {msg => <span className='text-red-500' >{msg}</span>}
        </ErrorMessage>
      </div>
    </div>
  )
}

export default InputTextArea