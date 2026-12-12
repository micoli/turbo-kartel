import type { Arrival as BaseArrival, Protocol } from '@micoli/p2p-game'
import type { Look } from '../shared/core/roster'
import type { Kart } from '../shared/drive/kart'
import type { Action, Snapshot } from '../shared/race/types'
import type { WorldSave } from '../shared/race/world'

export interface Arrival extends BaseArrival {
  look?: Look
}

// Where a player's own kart is, as simulated by their browser.
export interface KartReport {
  race: number
  kart: Kart
}

export interface GameProtocol extends Protocol {
  arrival: Arrival
  snapshot: Snapshot
  input: KartReport
  action: Action
  save: WorldSave
}
