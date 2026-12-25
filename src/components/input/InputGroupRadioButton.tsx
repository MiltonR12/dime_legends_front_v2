import { useField } from "formik"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

type Props = {
  options: { value: string; label: string }[]
  name: string
  label: string
  disabled?: boolean
}

function InputGroupRadioButton({ options, name, label, disabled }: Props) {
  const [{ value }, , { setValue }] = useField<string>(name)

  return (
    <div className="flex flex-col gap-1.5">
      <span id={`${name}-label`} className="text-sm font-medium leading-5 text-admin-text">
        {label}
      </span>
      <RadioGroup
        disabled={disabled}
        value={value}
        onValueChange={(next) => setValue(next)}
        name={name}
        aria-labelledby={`${name}-label`}
        className="grid h-10 auto-cols-fr grid-flow-col gap-1 rounded-md border border-admin-border-strong bg-admin-input p-1 md:h-9"
      >
        {options.map((option) => (
          <div key={option.value} className="min-w-0">
            <RadioGroupItem value={option.value} id={`${name}-${option.value}`} className="peer sr-only" />
            <label
              htmlFor={`${name}-${option.value}`}
              className="flex h-full cursor-pointer items-center justify-center truncate rounded px-2 text-sm text-admin-muted transition-colors duration-150 hover:text-admin-text peer-focus-visible:ring-2 peer-focus-visible:ring-admin-accent peer-data-[state=checked]:bg-admin-row peer-data-[state=checked]:font-medium peer-data-[state=checked]:text-admin-text"
            >
              {option.label}
            </label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

export default InputGroupRadioButton
