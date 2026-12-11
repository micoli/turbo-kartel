import type { Kart } from '../shared/drive/kart'
import type { Action, Settings, Snapshot } from '../shared/race/types'
import type { VoiceRoute } from './transport'

export interface SessionState {
  snapshot: Snapshot | null
  error: 'full' | 'hostAway' | 'hostLeft' | 'replaced' | null
}

export interface HostControls {
  start: () => void
  next: () => void
  backToLobby: () => void
  configure: (changes: Partial<Settings>) => void
}

export interface Session {
  controls?: HostControls
  subscribe: (listener: (state: SessionState) => void) => () => void
  subscribeVoice: (listener: (route: VoiceRoute) => void) => () => void
  // Where this player's own kart is, as simulated by this browser.
  sendKart: (race: number, kart: Kart) => void
  act: (action: Action) => void
  leave: () => void | Promise<void>
}
