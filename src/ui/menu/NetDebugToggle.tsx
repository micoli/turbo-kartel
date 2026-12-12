import { saveNetDebug, useNetDebug } from '@micoli/p2p-game'
import { useI18n } from '../../i18n/language'

export const NetDebugToggle = () => {
  const { t } = useI18n()
  const enabled = useNetDebug()

  return (
    <button aria-pressed={enabled} onClick={() => saveNetDebug(!enabled)}>
      {enabled ? '✅' : '⬜'} {t.netDebug}
    </button>
  )
}
