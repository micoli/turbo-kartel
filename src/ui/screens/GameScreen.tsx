import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Session, SessionState } from '../../net/session'
import type { VoiceChat } from '../audio/voiceChat'
import { loadAutoAccelerate, saveAutoAccelerate } from '../common/storage'
import { Lobby } from '../lobby/Lobby'
import { PreferencesTab } from '../lobby/PreferencesTab'
import { TopMenu } from '../menu/TopMenu'
import { RaceView } from '../hud/RaceView'
import { useMicKey } from '../voice/useMicKey'
import { useVoiceChat } from '../voice/useVoiceChat'

interface Props {
  session: Session
  voice?: VoiceChat
  code: string
  rejoin?: string
  active: boolean
  shareable?: boolean
  onQuit?: () => void
}

export const GameScreen = ({ session, voice, code, rejoin, active, shareable, onQuit }: Props) => {
  const { t } = useI18n()
  const [{ snapshot, error }, setState] = useState<SessionState>({ snapshot: null, error: null })
  const [autoAccelerate, setAutoAccelerate] = useState(loadAutoAccelerate)
  const voiceChat = useVoiceChat(session, voice, snapshot?.selfId)
  useMicKey(voiceChat, active)

  useEffect(() => session.subscribe(setState), [session])
  useEffect(() => session.subscribeVoice((route) => voice?.setRoute(route)), [session, voice])

  const toggleAutoAccelerate = () => {
    saveAutoAccelerate(!autoAccelerate)
    setAutoAccelerate(!autoAccelerate)
  }

  const fatal = error && error !== 'hostAway'

  return (
    <div className="game-screen">
      <TopMenu
        code={code}
        rejoin={rejoin}
        voice={voice}
        voiceChat={voiceChat}
        shareable={shareable}
        autoAccelerate={autoAccelerate}
        onToggleAutoAccelerate={toggleAutoAccelerate}
        onQuit={onQuit}
      />
      {fatal && (
        <div className="message">
          <p>{{ full: t.gameFull, hostLeft: t.hostLeft, replaced: t.replaced }[error]}</p>
          {onQuit && <button onClick={onQuit}>{t.quit}</button>}
        </div>
      )}
      {!fatal && !snapshot && <p className="message">{t.connecting}</p>}
      {!fatal && snapshot?.phase === 'lobby' && (
        <Lobby
          session={session}
          snapshot={snapshot}
          inviteCode={shareable ? code : undefined}
          preferences={
            <PreferencesTab
              voice={voice}
              voiceChat={voiceChat}
              autoAccelerate={autoAccelerate}
              onToggleAutoAccelerate={toggleAutoAccelerate}
            />
          }
        />
      )}
      {!fatal && snapshot && snapshot.phase !== 'lobby' && (
        <RaceView session={session} snapshot={snapshot} active={active} autoAccelerate={autoAccelerate} />
      )}
      {error === 'hostAway' && <p className="banner" role="alert">{t.hostAway}</p>}
    </div>
  )
}
