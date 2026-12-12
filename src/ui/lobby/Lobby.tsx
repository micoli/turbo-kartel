import { useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n/language'
import type { Session } from '../../net/session'
import type { Snapshot } from '../../shared/race/types'
import { saveLook, savePlayerName } from '../common/storage'
import { HostSettings } from './HostSettings'
import { LobbyInvite } from './LobbyInvite'
import { LobbyTabs, type LobbyTab } from './LobbyTabs'
import { LookPicker } from './LookPicker'
import { NameField } from './NameField'
import { Roster } from './Roster'
import { TrackVote } from './TrackVote'

interface Props {
  session: Session
  snapshot: Snapshot
  preferences: ReactNode
  inviteCode?: string
}

export const Lobby = ({ session, snapshot, preferences, inviteCode }: Props) => {
  const { t } = useI18n()
  const [tab, setTab] = useState<LobbyTab>('players')
  const self = snapshot.members.find((member) => member.id === snapshot.selfId)
  const hosting = snapshot.hostId === snapshot.selfId

  return (
    <div className="lobby">
      <section className="panel lobby-panel">
        <header>
          <span className="flag">🏁</span>
          <span className="title">{t.lobbyTitle}</span>
          <small className="tally">{t.playerTally(snapshot.members.length)}</small>
        </header>
        <LobbyTabs tab={tab} onChange={setTab} />
        <div role="tabpanel" id={`lobby-panel-${tab}`} aria-labelledby={`lobby-tab-${tab}`} className="tab-panel">
          {tab === 'driver' && self && (
            <>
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
            </>
          )}
          {tab === 'track' && <TrackVote snapshot={snapshot} onVote={(track) => session.act({ kind: 'vote', track })} />}
          {tab === 'players' && (
            <>
              <Roster snapshot={snapshot} />
              {inviteCode && <LobbyInvite code={inviteCode} />}
              {hosting && session.controls && (
                <HostSettings settings={snapshot.settings} onChange={session.controls.configure} />
              )}
            </>
          )}
          {tab === 'settings' && preferences}
        </div>
        <footer>
          {hosting && session.controls ? (
            <button className="primary start" onClick={session.controls.start}>
              {t.start}
            </button>
          ) : (
            <p className="waiting">{t.waitingHost}</p>
          )}
        </footer>
      </section>
    </div>
  )
}
