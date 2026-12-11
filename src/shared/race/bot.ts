import type { KartStats } from '../core/roster'
import type { Controls, Kart } from '../drive/kart'
import { pointAt, type Track } from '../track/track'
import type { Difficulty, Entry } from './types'

const PACE: Record<Difficulty, number> = { easy: 0.82, normal: 0.92, hard: 1 }
const CATCH_UP_GAP = 40

export const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

// Each bot keeps its own line across the road, so that they do not drive in single file.
const laneOf = (track: Track, entry: Entry, seed: number) => Math.sin(seed * 2.4 + entry.distance / 55) * track.def.width * 0.25

export const botControls = (track: Track, entry: Entry, seed: number, difficulty: Difficulty): Controls => {
  const kart: Kart = entry.kart
  const ahead = 9 + Math.max(0, kart.speed) * 0.35
  const target = pointAt(track, entry.s + ahead, laneOf(track, entry, seed))
  const off = wrapAngle(Math.atan2(target.x - kart.x, target.z - kart.z) - kart.heading)
  const steer = Math.max(-1, Math.min(1, -off * 3))
  const drifting = difficulty !== 'easy' && (kart.drift ? Math.sign(-off) === kart.drift && Math.abs(off) > 0.12 : Math.abs(off) > 0.4)
  return { throttle: true, brake: Math.abs(off) > 1.2 && kart.speed > 14, steer, drift: drifting }
}

// Bots drive slower on easy; below hard, they also wait for players far behind and chase those far ahead.
export const botStats = (stats: KartStats, difficulty: Difficulty, lead: number | null): KartStats => {
  let pace = PACE[difficulty]
  if (difficulty !== 'hard' && lead !== null) {
    if (lead > CATCH_UP_GAP) pace *= 0.93
    if (lead < -CATCH_UP_GAP) pace *= 1.07
  }
  return { ...stats, topSpeed: stats.topSpeed * pace, acceleration: stats.acceleration * pace }
}
