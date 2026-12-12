import { PeerSession } from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'
import type { HostControls, Session } from './session'
import type { Arrival, Transport } from './transport'
import { worldGames, type WorldGame } from './worldGame'

// A player's session for the whole game, switching between host and guest as the host migrates.
export class GameSession extends PeerSession<GameProtocol, WorldGame> implements Session {
  private constructor(transport: Transport, arrival: Arrival, hosting: boolean) {
    super(transport, arrival, hosting ? arrival : null, { factory: worldGames })
  }

  static host(transport: Transport, arrival: Arrival): GameSession {
    return new GameSession(transport, arrival, true)
  }

  static join(transport: Transport, arrival: Arrival): GameSession {
    return new GameSession(transport, arrival, false)
  }

  override get controls(): HostControls | undefined {
    return super.controls as HostControls | undefined
  }
}
