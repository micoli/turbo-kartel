import { useI18n } from '../../i18n/language'

export const Countdown = ({ time }: { time: number }) => {
  const { t } = useI18n()
  if (time > 1 || time < -3) return null

  return (
    <div className="countdown" role="status">
      {time < 0 ? Math.ceil(-time) : t.go}
    </div>
  )
}
