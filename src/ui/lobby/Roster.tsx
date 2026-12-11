import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/race/types'

export const Roster = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()

  return (
    <ul className="roster" aria-label={t.connectedPlayers}>
      {snapshot.members.map(({ id, name, look, voice }) => (
        <li key={id}>
          <i style={{ background: look.color }} />
          {name}
          <small>
            {t.drivers[look.driver]} · {t.karts[look.kart]}
          </small>
          {id === snapshot.selfId && <em>{t.you}</em>}
          {id === snapshot.hostId && <em>{t.host}</em>}
          {voice && '🎧'}
        </li>
      ))}
    </ul>
  )
}
