import { useField } from "formik"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectTrigger } from "@/components/ui/select"
import FieldShell, { useFieldError } from "./FieldShell"

type Option = {
  value: string
  label: string
  image?: string | null
}

type Props = {
  label: string
  name: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  list: Option[]
}

function OptionLogo({ option }: { option: Option }) {
  if (option.image === undefined) return null
  return (
    <Avatar className="h-6 w-6">
      <AvatarImage src={option.image || undefined} alt="" className="object-cover" />
      <AvatarFallback className="text-[10px]">{option.label.slice(0, 2).toUpperCase()}</AvatarFallback>
    </Avatar>
  )
}

function InputSelect({ label, name, required, disabled, list, placeholder = "Selecciona una opción" }: Props) {
  const [{ value }, , { setValue }] = useField<string>(name)
  const error = useFieldError(name)
  const selected = list.find((item) => item.value === value)

  return (
    <FieldShell name={name} label={label} required={required}>
      <Select disabled={disabled} value={value ?? ""} onValueChange={(next) => setValue(next)}>
        <SelectTrigger id={name} aria-invalid={!!error} className="aria-[invalid=true]:border-admin-danger">
          {selected ? (
            <span className="min-w-0">
              <span className="flex min-w-0 items-center gap-2">
                <OptionLogo option={selected} />
                <span className="truncate">{selected.label}</span>
              </span>
            </span>
          ) : (
            <span className="text-admin-muted">{placeholder}</span>
          )}
        </SelectTrigger>
        <SelectContent>
          {list.map((item) => (
            <SelectPrimitive.Item
              key={item.value}
              value={item.value}
              className="relative flex cursor-pointer items-center gap-2 rounded py-2 pl-8 pr-2 text-sm outline-none focus:bg-admin-row md:py-1.5"
            >
              <span className="absolute left-2 flex h-4 w-4 items-center justify-center">
                <SelectPrimitive.ItemIndicator>
                  <Check className="h-4 w-4" />
                </SelectPrimitive.ItemIndicator>
              </span>
              <OptionLogo option={item} />
              <SelectPrimitive.ItemText>{item.label}</SelectPrimitive.ItemText>
            </SelectPrimitive.Item>
          ))}
          {list.length === 0 && <p className="px-2 py-3 text-sm text-admin-muted">No hay opciones todavía.</p>}
        </SelectContent>
      </Select>
    </FieldShell>
  )
}

export default InputSelect
