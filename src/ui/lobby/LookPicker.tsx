import { useI18n } from '../../i18n/language'
import { COLORS, DRIVERS, KARTS, type Look } from '../../shared/core/roster'
import { ColourPicker } from './ColourPicker'
import { KartPreview } from './KartPreview'
import { KartStatsView } from './KartStatsView'
import { Picker } from './Picker'

interface Props {
  look: Look
  onChange: (look: Look) => void
  collapsible?: boolean
}

export const LookPicker = ({ look, onChange, collapsible }: Props) => {
  const { t } = useI18n()

  const options = (
    <>
      <Picker label={t.driver} options={DRIVERS} value={look.driver} names={t.drivers} onChange={(driver) => onChange({ ...look, driver })} />
      <Picker label={t.kart} options={KARTS} value={look.kart} names={t.karts} onChange={(kart) => onChange({ ...look, kart })} />
      <KartStatsView kart={look.kart} />
      <ColourPicker colors={COLORS} value={look.color} onChange={(color) => onChange({ ...look, color })} />
    </>
  )

  return (
    <div className="look-picker">
      <KartPreview look={look} />
      {collapsible ? (
        <details className="look-options">
          <summary>{t.customise}</summary>
          {options}
        </details>
      ) : (
        options
      )}
    </div>
  )
}
