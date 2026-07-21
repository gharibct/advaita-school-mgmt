"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const ALL_VALUE = "__all__";

export interface ComboSelectOption {
  value: string;
  label: string;
}

interface ComboSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: ComboSelectOption[];
  placeholder: string;
  /** When provided, prepends an "All ___" option with value === ALL_VALUE. Omit for required selects. */
  allLabel?: string;
  disabled?: boolean;
  triggerClassName?: string;
}

export function ComboSelect({
  value,
  onValueChange,
  options,
  placeholder,
  allLabel,
  disabled,
  triggerClassName,
}: ComboSelectProps) {
  const selectedLabel = value === ALL_VALUE ? allLabel : options.find((o) => o.value === value)?.label;

  return (
    <Select
      value={value}
      onValueChange={(v) => onValueChange(v ?? (allLabel ? ALL_VALUE : ""))}
      disabled={disabled}
    >
      <SelectTrigger className={triggerClassName ?? "w-64"}>
        <SelectValue placeholder={placeholder}>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {allLabel ? <SelectItem value={ALL_VALUE}>{allLabel}</SelectItem> : null}
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
