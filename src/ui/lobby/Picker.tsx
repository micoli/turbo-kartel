interface Props<T extends string> {
  label: string
  options: readonly T[]
  value: T
  names: Record<T, string>
  onChange: (value: T) => void
}

export const Picker = <T extends string>({ label, options, value, names, onChange }: Props<T>) => (
  <fieldset className="picker">
    <legend>{label}</legend>
    {options.map((option) => (
      <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)}>
        {names[option]}
      </button>
    ))}
  </fieldset>
)
