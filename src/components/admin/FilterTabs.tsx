type Option<T extends string> = { value: T; label: string; count?: number }

type Props<T extends string> = {
  label: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}

/** Filtro de pocas opciones, siempre a la vista. */
function FilterTabs<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="sin-barra -mx-1 flex gap-1 overflow-x-auto px-1 py-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-admin-muted transition-colors duration-150 hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent aria-pressed:bg-admin-row aria-pressed:text-admin-text md:h-8"
        >
          {option.label}
          {option.count !== undefined && <span className="font-normal tabular-nums text-admin-muted">{option.count}</span>}
        </button>
      ))}
    </div>
  )
}

export default FilterTabs
