import type { Look } from '../core/roster'
import type { Kart } from '../drive/kart'
import type { TrackId } from '../track/track'

export type ItemKind = 'nitro' | 'fish' | 'banana' | 'vest' | 'raid'

export type Difficulty = 'easy' | 'normal' | 'hard'

export interface Settings {
  mode: 'race' | 'grandprix'
  difficulty: Difficulty
  fillBots: boolean
}

export const DEFAULT_SETTINGS: Settings = { mode: 'race', difficulty: 'normal', fillBots: true }

export interface Member {
  id: string
  name: string
  bot: boolean
  look: Look
  connected: boolean
  voice: boolean
  vote: TrackId | null
  points: number
}

export interface Entry {
  id: string
  kart: Kart
  items: (ItemKind | null)[]
  // Metres covered since the start line, negative on the grid.
  distance: number
  s: number
  rank: number
  finishedAt: number | null
}

// A banana waits on the road; a fish runs along it towards its target.
export interface Entity {
  id: number
  kind: 'banana' | 'fish'
  owner: string
  target: string | null
  x: number
  y: number
  z: number
  s: number
  lateral: number
  age: number
}

export interface RaidEvent {
  id: number
  by: string
  targets: string[]
  age: number
}

export interface Race {
  id: number
  track: TrackId
  // Negative during the countdown.
  time: number
  entries: Entry[]
  entities: Entity[]
  // Seconds before each item box comes back, 0 when it is there.
  boxes: number[]
  raids: RaidEvent[]
}

export type Phase = 'lobby' | 'racing' | 'results'

export interface GrandPrix {
  tracks: TrackId[]
  round: number
}

export type Action =
  | { kind: 'use'; slot: number }
  | { kind: 'hit'; entity: number }
  | { kind: 'look'; look: Look }
  | { kind: 'rename'; name: string }
  | { kind: 'vote'; track: TrackId }
  | { kind: 'voice'; enabled: boolean }

export interface Snapshot {
  selfId: string
  hostId: string
  phase: Phase
  settings: Settings
  members: Member[]
  race: Race | null
  grandPrix: GrandPrix | null
}
