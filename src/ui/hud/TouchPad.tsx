import { useEffect } from 'react'
import { useI18n } from '../../i18n/language'
import { setTouch } from '../../game/input'
import { TouchButton } from './TouchButton'

export const TouchPad = () => {
  const { t } = useI18n()

  useEffect(() => () => setTouch({ steer: 0, brake: false, drift: false, throttle: false }), [])

  return (
    <div className="touch-pad">
      <div>
        <TouchButton label={t.commands.left} icon="◀" onPress={(down) => setTouch({ steer: down ? -1 : 0 })} />
        <TouchButton label={t.commands.right} icon="▶" onPress={(down) => setTouch({ steer: down ? 1 : 0 })} />
      </div>
      <div>
        <TouchButton label={t.commands.down} icon="▼" onPress={(down) => setTouch({ brake: down })} />
        <TouchButton label={t.commands.drift} icon="💨" onPress={(down) => setTouch({ drift: down })} />
        <TouchButton label={t.commands.up} icon="▲" onPress={(down) => setTouch({ throttle: down })} />
      </div>
    </div>
  )
}
