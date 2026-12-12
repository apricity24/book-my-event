import { ChevronDown } from 'lucide-react';

interface SortSelectProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** A compact toolbar select: "Sort by  Soonest first ⌄" inside one bordered control. */
export function SortSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: SortSelectProps<T>) {
  return (
    <label className="relative inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface pr-8 pl-3 text-sm shadow-card transition-colors focus-within:border-ink focus-within:ring-[3px] focus-within:ring-ink/10 hover:border-ink-muted">
      <span className="text-ink-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="cursor-pointer appearance-none bg-transparent pr-1 font-medium text-ink focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 size-4 text-ink-muted"
        aria-hidden
      />
    </label>
  );
}
