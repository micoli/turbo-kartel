import type { Session } from '../net/session'
import { KART_STATS } from '../shared/core/roster'
import { bump } from '../shared/drive/bump'
import { takeHit, takeRaid, useNitro, useVest } from '../shared/drive/effects'
import { IDLE, stepKart, type Controls, type Kart } from '../shared/drive/kart'
import { botControls } from '../shared/race/bot'
import { touches } from '../shared/race/items'
import type { Entry, Race, Snapshot } from '../shared/race/types'
import { getTrack } from '../shared/track/tracks'
import { locate } from '../shared/track/track'

const SEND_SECONDS = 1 / 20
const MAX_STEP = 1 / 60
// Pressing the throttle this late in the countdown, no earlier, gives a flying start.
const START_WINDOW = 0.6
const START_BOOST = 1

export interface Other {
  id: string
  kart: Kart
}

// Simulates this player's own kart, which the host only learns about.
export class Pilot {
  kart: Kart | null = null
  steer = 0
  private raceId = 0
  private sinceSend = 0
  private throttleSince: number | null = null
  private started = false
  private distance = 0
  private readonly hit = new Set<number>()
  private readonly raided = new Set<number>()
  private readonly used = new Map<number, number>()

  constructor(private readonly session: Session) {}

  frame(snapshot: Snapshot, clock: number, input: Controls, others: Other[], dt: number): void {
    const race = snapshot.race
    const entry = race?.entries.find(({ id }) => id === snapshot.selfId)
    if (!race || !entry) {
      this.kart = null
      return
    }
    if (race.id !== this.raceId || !this.kart) this.reset(race, entry)
    const kart = this.kart!
    if (clock < 0) {
      this.throttleSince = input.throttle ? (this.throttleSince ?? clock) : null
      this.steer = input.steer
      return
    }
    if (!this.started) {
      this.started = true
      if (this.throttleSince !== null && this.throttleSince >= -START_WINDOW) kart.boost = START_BOOST
    }
    if (snapshot.phase !== 'racing') return this.coast(race, kart, dt)

    const track = getTrack(race.track)
    const member = snapshot.members.find(({ id }) => id === snapshot.selfId)!
    const stats = KART_STATS[member.look.kart]
    const finished = entry.finishedAt !== null
    // Past the line, the kart carries on by itself.
    const controls = finished ? botControls(track, { ...entry, kart, s: locate(track, kart.x, kart.z, kart.index).s, distance: this.distance }, 1, 'easy') : input
    this.steer = controls.steer
    for (let left = dt; left > 0; left -= MAX_STEP) stepKart(kart, controls, stats, track, Math.min(left, MAX_STEP))
    others.forEach((other) => {
      const weight = KART_STATS[snapshot.members.find(({ id }) => id === other.id)?.look.kart ?? 'sedan'].weight
      bump(kart, stats.weight, other.kart, weight)
    })
    this.suffer(race, entry)

    this.sinceSend += dt
    if (this.sinceSend < SEND_SECONDS) return
    this.sinceSend = 0
    this.session.sendInput({ race: race.id, kart })
  }

  useItem(snapshot: Snapshot, clock: number, slot: number): boolean {
    const item = snapshot.race?.entries.find(({ id }) => id === snapshot.selfId)?.items[slot]
    if (!item || !this.kart || clock < 0 || snapshot.phase !== 'racing') return false
    // The slot empties only when the host's next snapshot arrives; this stops a second launch meanwhile.
    const now = performance.now()
    if (now - (this.used.get(slot) ?? -Infinity) < 600) return false
    this.used.set(slot, now)
    if (item === 'nitro') useNitro(this.kart)
    if (item === 'vest') useVest(this.kart)
    this.session.act({ kind: 'use', slot })
    return true
  }

  private reset(race: Race, entry: Entry): void {
    this.raceId = race.id
    this.kart = { ...entry.kart }
    this.distance = entry.distance
    this.throttleSince = null
    this.started = race.time > 0
    this.hit.clear()
    this.raided.clear()
    this.used.clear()
  }

  private coast(race: Race, kart: Kart, dt: number): void {
    stepKart(kart, IDLE, KART_STATS.sedan, getTrack(race.track), Math.min(dt, MAX_STEP))
  }

  // Each player decides whether their own kart was hit.
  private suffer(race: Race, entry: Entry): void {
    const kart = this.kart!
    this.distance = entry.distance
    race.entities.forEach((entity) => {
      if (this.hit.has(entity.id) || !touches(entity, { ...entry, kart })) return
      this.hit.add(entity.id)
      takeHit(kart)
      this.session.act({ kind: 'hit', entity: entity.id })
    })
    race.raids.forEach((raid) => {
      if (this.raided.has(raid.id) || !raid.targets.includes(entry.id)) return
      this.raided.add(raid.id)
      takeRaid(kart)
    })
  }
}
