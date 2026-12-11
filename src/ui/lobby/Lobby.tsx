import { useI18n } from '../../i18n/language'
import type { Session } from '../../net/session'
import type { Snapshot } from '../../shared/race/types'
import { saveLook, savePlayerName } from '../common/storage'
import { HostSettings } from './HostSettings'
import { LookPicker } from './LookPicker'
import { NameField } from './NameField'
import { Roster } from './Roster'
import { TrackVote } from './TrackVote'

interface Props {
  session: Session
  snapshot: Snapshot
}

export const Lobby = ({ session, snapshot }: Props) => {
  const { t } = useI18n()
  const self = snapshot.members.find((member) => member.id === snapshot.selfId)
  const hosting = snapshot.hostId === snapshot.selfId

  return (
    <div className="lobby">
      {self && (
        <section className="panel">
          <NameField
            name={self.name}
            onRename={(name) => {
              savePlayerName(name)
              session.act({ kind: 'rename', name })
            }}
          />
          <LookPicker
            look={self.look}
            onChange={(look) => {
              saveLook(look)
              session.act({ kind: 'look', look })
            }}
          />
        </section>
      )}
      <section className="panel">
        <TrackVote snapshot={snapshot} onVote={(track) => session.act({ kind: 'vote', track })} />
        <Roster snapshot={snapshot} />
        {hosting && session.controls ? (
          <>
            <HostSettings settings={snapshot.settings} onChange={session.controls.configure} />
            <button className="primary" onClick={session.controls.start}>
              {t.start}
            </button>
          </>
        ) : (
          <p>{t.waitingHost}</p>
        )}
      </section>
    </div>
  )
}
