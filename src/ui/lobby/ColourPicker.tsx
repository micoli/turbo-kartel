import { useI18n } from '../../i18n/language'

interface Props {
  colors: readonly string[]
  value: string
  onChange: (color: string) => void
}

export const ColourPicker = ({ colors, value, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <fieldset className="colour-picker">
      <legend>{t.colour}</legend>
      {colors.map((color, i) => (
        <button
          key={color}
          type="button"
          aria-label={`${t.colour} ${i + 1}`}
          aria-pressed={color === value}
          style={{ background: color }}
          onClick={() => onChange(color)}
        />
      ))}
    </fieldset>
  )
}
