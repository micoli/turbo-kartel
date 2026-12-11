import { useEffect } from 'react'
import { useI18n } from '../../i18n/language'
import { setTouch } from '../../game/input'
import { TouchButton } from './TouchButton'
import { TouchStick } from './TouchStick'

export const TouchPad = () => {
  const { t } = useI18n()

  useEffect(() => () => setTouch({ drift: false }), [])

  return (
    <>
      <TouchStick />
      <div className="touch-drift">
        <TouchButton label={t.commands.drift} icon="💨" onPress={(down) => setTouch({ drift: down })} />
      </div>
    </>
  )
}
