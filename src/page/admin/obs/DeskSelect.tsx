import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type DeskOption = {
  value: string;
  label: string;
};

export function DeskSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
  className,
}: {
  label?: string;
  value: string;
  options: DeskOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const current = options.some((option) => option.value === value)
    ? value
    : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? <span className="text-[13px] leading-5 text-admin-muted">{label}</span> : null}
      <Select value={current} onValueChange={onChange}>
        <SelectTrigger aria-label={label}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
