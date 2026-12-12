import type { Session as LibSession, SessionState as LibSessionState } from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'
import type { Settings } from '../shared/race/types'

export type SessionState = LibSessionState<GameProtocol['snapshot']>

export interface HostControls {
  start: () => void
  next: () => void
  backToLobby: () => void
  configure: (changes: Partial<Settings>) => void
}

export interface Session extends LibSession<GameProtocol> {
  controls?: HostControls
}
