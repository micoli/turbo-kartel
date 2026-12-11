import { useI18n } from '../../i18n/language'
import type { Difficulty, Settings } from '../../shared/race/types'
import { Picker } from './Picker'

const MODES = ['race', 'grandprix'] as const
const LEVELS: readonly Difficulty[] = ['easy', 'normal', 'hard']

interface Props {
  settings: Settings
  onChange: (changes: Partial<Settings>) => void
}

export const HostSettings = ({ settings, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <div className="host-settings">
      <Picker label={t.mode} options={MODES} value={settings.mode} names={t.modes} onChange={(mode) => onChange({ mode })} />
      <label>
        <input type="checkbox" checked={settings.fillBots} onChange={(e) => onChange({ fillBots: e.target.checked })} />
        {t.fillBots}
      </label>
      {settings.fillBots && (
        <Picker
          label={t.difficulty}
          options={LEVELS}
          value={settings.difficulty}
          names={t.difficulties}
          onChange={(difficulty) => onChange({ difficulty })}
        />
      )}
    </div>
  )
}
