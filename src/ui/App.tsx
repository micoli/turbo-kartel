import { NetOverlay, useNetDebug } from '@micoli/p2p-game'
import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/language'
import { GameSession } from '../net/gameSession'
import { loadSavedGame, savedGames, type SavedGame } from '../net/savedGame'
import type { Session } from '../net/session'
import type { Replica, Transport } from '../net/transport'
import type { Snapshot } from '../shared/race/types'
import { createTrysteroTransport } from '../net/trysteroTransport'
import { VoiceChat } from './audio/voiceChat'
import { invitedCode, inviteUrl, isAutoJoin, rejoinToken, rejoinUrl, rememberCode } from './common/invite'
import { loadLook, loadPlayerName, loadPlayerToken, savePlayerToken } from './common/storage'
import { DebugGrid } from './debug/DebugGrid'
import { debugParams } from './debug/debugParams'
import { GameScreen } from './screens/GameScreen'
import { Home } from './screens/Home'
import { ResumePrompt } from './screens/ResumePrompt'

const debugPlayers = Number(debugParams.get('debug'))

interface Game {
  session: Session
  voice: VoiceChat | undefined
  code: string
  hosting: boolean
  rejoin: string
}

const voiceOf = (transport: Transport) => (transport.media ? new VoiceChat(transport.media) : undefined)

const namesOf = (snapshot: Snapshot) => Object.fromEntries(snapshot.members.map((member) => [member.id, member.name]))

const play = (code: string, name: string, mode: 'host' | 'join' | SavedGame): Game => {
  const transport = createTrysteroTransport(code)
  const token = loadPlayerToken(code)
  const arrival = { name, token, look: loadLook() }
  const persist = (replica: Replica, selfId: string) => void savedGames.save(code, { replica, selfId, savedAt: Date.now() })
  const session =
    mode === 'join'
      ? GameSession.join(transport, arrival)
      : mode === 'host'
        ? GameSession.host(transport, arrival, persist)
        : GameSession.resume(transport, arrival, mode, persist)
  return { code, hosting: mode !== 'join', session, voice: voiceOf(transport), rejoin: rejoinUrl(code, token) }
}

const hostGame = (code: string, name: string): Game => {
  void savedGames.clear(code)
  return play(code, name, 'host')
}

const joinGame = (code: string, name: string): Game => {
  // A reload then takes the player straight back to their place.
  history.replaceState(null, '', inviteUrl(code))
  return play(code, name, 'join')
}

const joinInvitedGame = () => {
  const code = invitedCode()
  if (!code || !isAutoJoin() || debugPlayers) return null
  const claimed = rejoinToken()
  if (claimed) savePlayerToken(code, claimed)
  return joinGame(code, loadPlayerName())
}

export const App = () => {
  const [game, setGame] = useState<Game | null>(joinInvitedGame)
  const { t } = useI18n()
  const netDebug = useNetDebug()
  const netLabels = { title: t.netOverlayTitle, none: t.netNone, direct: t.netDirect, relayed: t.netRelayed, hops: t.netHops }
  const [resumable, setResumable] = useState<SavedGame | null>(null)

  useEffect(() => {
    setResumable(null)
    if (!game || game.hosting) return
    let current = true
    void loadSavedGame(savedGames, game.code).then((saved) => current && setResumable(saved))
    return () => {
      current = false
    }
  }, [game])

  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 1), 4)} />

  if (!game) {
    return (
      <Home
        onCreate={(name, code) => setGame(hostGame(code, name))}
        onJoin={(name, code) => setGame(joinGame(code, name))}
      />
    )
  }

  const close = () => {
    game.voice?.dispose()
    game.session.leave()
  }

  const quit = () => {
    close()
    rememberCode(game.code)
    setGame(null)
  }

  const resume = (saved: SavedGame) => {
    close()
    setGame(play(game.code, loadPlayerName(), saved))
  }

  const discard = () => {
    void savedGames.clear(game.code)
    setResumable(null)
  }

  return (
    <main className="fullscreen">
      <GameScreen session={game.session} voice={game.voice} code={game.code} rejoin={game.rejoin} active shareable onQuit={quit} />
      {netDebug && <NetOverlay session={game.session} namesOf={namesOf} labels={netLabels} />}
      {resumable && !game.hosting && (
        <ResumePrompt session={game.session} onResume={() => resume(resumable)} onDiscard={discard} />
      )}
    </main>
  )
}
