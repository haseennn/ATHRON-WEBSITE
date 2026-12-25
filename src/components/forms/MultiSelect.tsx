interface MultiSelectProps {
  id: string;
  label: string;
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
  required?: boolean;
  hint?: string;
  error?: string;
  columns?: 1 | 2;
}

export function MultiSelect({
  id,
  label,
  options,
  value,
  onChange,
  required = false,
  hint,
  error,
  columns = 2,
}: MultiSelectProps) {
  const toggle = (option: string) => {
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
  };

  return (
    <fieldset id={id} aria-describedby={`${id}-hint ${id}-error`} aria-invalid={Boolean(error)}>
      <legend className="field-label">
        {label} {required && <span className="text-gold" aria-hidden="true">*</span>}
        {required && <span className="sr-only"> (required)</span>}
      </legend>
      {hint && <p id={`${id}-hint`} className="mb-3 text-xs text-muted">{hint}</p>}
      <div className={`grid gap-2 ${columns === 2 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
        {options.map((option) => {
          const selected = value.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(option)}
              className={`flex min-h-[44px] items-center gap-3 rounded-sm border px-3.5 py-2 text-left text-[13px] transition-all duration-200 ${
                selected
                  ? 'border-gold/70 bg-gold/[0.13] text-chalk shadow-[inset_0_0_18px_rgba(214,168,75,0.08)]'
                  : 'border-white/10 bg-void/50 text-silver hover:border-gold/35 hover:text-chalk'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border text-[10px] ${
                  selected ? 'border-gold bg-gold text-void' : 'border-white/25'
                }`}
                aria-hidden="true"
              >
                {selected ? '✓' : ''}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
      <p id={`${id}-error`} className="mt-2 min-h-[1rem] text-xs text-red" role={error ? 'alert' : undefined}>
        {error || ''}
      </p>
    </fieldset>
  );
}
