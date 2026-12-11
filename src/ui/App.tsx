import { useState } from 'react'
import { GameSession } from '../net/gameSession'
import type { Session } from '../net/session'
import type { Transport } from '../net/transport'
import { createTrysteroTransport } from '../net/trysteroTransport'
import { VoiceChat } from './audio/voiceChat'
import { invitedCode, inviteUrl, isAutoJoin, rejoinToken, rejoinUrl, rememberCode } from './common/invite'
import { loadLook, loadPlayerName, loadPlayerToken, savePlayerToken } from './common/storage'
import { DebugGrid } from './debug/DebugGrid'
import { debugParams } from './debug/debugParams'
import { GameScreen } from './screens/GameScreen'
import { Home } from './screens/Home'

const debugPlayers = Number(debugParams.get('debug'))

interface Game {
  session: Session
  voice: VoiceChat | undefined
  code: string
  rejoin: string
}

const voiceOf = (transport: Transport) => (transport.media ? new VoiceChat(transport.media) : undefined)

const play = (code: string, name: string, hosting: boolean): Game => {
  const transport = createTrysteroTransport(code)
  const token = loadPlayerToken(code)
  const arrival = { name, token, look: loadLook() }
  const session = hosting ? GameSession.host(transport, arrival) : GameSession.join(transport, arrival)
  return { code, session, voice: voiceOf(transport), rejoin: rejoinUrl(code, token) }
}

const joinGame = (code: string, name: string): Game => {
  // A reload then takes the player straight back to their place.
  history.replaceState(null, '', inviteUrl(code))
  return play(code, name, false)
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

  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 1), 4)} />

  if (!game) {
    return (
      <Home
        onCreate={(name, code) => setGame(play(code, name, true))}
        onJoin={(name, code) => setGame(joinGame(code, name))}
      />
    )
  }

  const quit = () => {
    game.voice?.dispose()
    game.session.leave()
    rememberCode(game.code)
    setGame(null)
  }

  return (
    <main className="fullscreen">
      <GameScreen session={game.session} voice={game.voice} code={game.code} rejoin={game.rejoin} active shareable onQuit={quit} />
    </main>
  )
}
