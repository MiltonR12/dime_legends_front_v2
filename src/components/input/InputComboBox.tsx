import { useState } from "react"
import { useField } from "formik"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import FieldShell, { useFieldError } from "./FieldShell"

type Props = {
  label: string
  name: string
  required?: boolean
  placeholder?: string
  disabled?: boolean
  list: { label: string; value: string }[]
}

function InputComboBox({ label, name, required, list, placeholder = "Selecciona una opción", disabled = false }: Props) {
  const [open, setOpen] = useState(false)
  const [{ value }, , { setValue }] = useField<string>(name)
  const error = useFieldError(name)
  // Un valor guardado que ya no está en la lista se muestra igual, en vez de parecer vacío.
  const options = !value || list.some((item) => item.value === value) ? list : [{ label: value, value }, ...list]

  return (
    <FieldShell name={name} label={label} required={required}>
      <Popover open={open && !disabled} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={name}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={!!error}
            disabled={disabled}
            className="w-full justify-between bg-admin-input px-3 font-normal hover:border-admin-muted/60 hover:bg-admin-input aria-[invalid=true]:border-admin-danger md:px-3"
          >
            <span className={cn("truncate", !value && "text-admin-muted")}>
              {options.find((item) => item.value === value)?.label ?? placeholder}
            </span>
            <ChevronsUpDown className="text-admin-muted" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command>
            <CommandInput placeholder="Buscar" />
            <CommandList>
              <CommandEmpty>Sin resultados.</CommandEmpty>
              <CommandGroup>
                {options.map((item) => (
                  <CommandItem
                    key={item.value}
                    value={item.value}
                    keywords={[item.label]}
                    onSelect={() => {
                      setValue(item.value)
                      setOpen(false)
                    }}
                  >
                    <Check className={cn("mr-2 h-4 w-4", value !== item.value && "opacity-0")} />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </FieldShell>
  )
}

export default InputComboBox
