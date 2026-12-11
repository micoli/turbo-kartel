import { useI18n } from '../../i18n/language'
import type { Session } from '../../net/session'
import { GRAND_PRIX_POINTS } from '../../shared/core/config'
import type { Snapshot } from '../../shared/race/types'
import { formatTime } from './formatTime'

interface Props {
  session: Session
  snapshot: Snapshot
}

export const Results = ({ session, snapshot }: Props) => {
  const { t } = useI18n()
  const { race, grandPrix, members } = snapshot
  if (!race) return null
  const memberOf = (id: string) => members.find((member) => member.id === id)
  const last = !grandPrix || grandPrix.round + 1 >= grandPrix.tracks.length
  const rows = [...race.entries].sort((a, b) =>
    grandPrix ? (memberOf(b.id)?.points ?? 0) - (memberOf(a.id)?.points ?? 0) || a.rank - b.rank : a.rank - b.rank,
  )
  const hosting = snapshot.hostId === snapshot.selfId

  return (
    <div className="results panel">
      <h2>
        {grandPrix ? (last ? t.finalStandings : t.grandPrixRound(grandPrix.round + 1, grandPrix.tracks.length)) : t.tracks[race.track]}
      </h2>
      <table>
        <tbody>
          {rows.map(({ id, rank, finishedAt }, i) => (
            <tr key={id} className={id === snapshot.selfId ? 'own' : undefined}>
              <th scope="row">{t.ordinal(i + 1)}</th>
              <td>
                <i style={{ background: memberOf(id)?.look.color }} />
                {memberOf(id)?.name}
              </td>
              <td>{finishedAt === null ? '—' : formatTime(finishedAt)}</td>
              {grandPrix && (
                <td>
                  <small>+{GRAND_PRIX_POINTS[rank - 1] ?? 0}</small> {memberOf(id)?.points}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {hosting && session.controls ? (
        <footer>
          {!last && (
            <button className="primary" onClick={session.controls.next}>
              {t.nextRace}
            </button>
          )}
          <button className={last ? 'primary' : undefined} onClick={session.controls.backToLobby}>
            {t.backToLobby}
          </button>
        </footer>
      ) : (
        <p>{t.waitingHost}</p>
      )}
    </div>
  )
}
