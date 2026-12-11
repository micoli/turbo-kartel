import { LAPS } from '../core/config'
import { locate, type Track } from '../track/track'
import type { Entry } from './types'

export const updateProgress = (entry: Entry, track: Track, time: number): void => {
  const { s } = locate(track, entry.kart.x, entry.kart.z, entry.kart.index)
  let delta = s - entry.s
  if (delta > track.length / 2) delta -= track.length
  if (delta < -track.length / 2) delta += track.length
  // A jump this long is a shortcut across the scenery, which does not count.
  if (Math.abs(delta) > track.length / 5) return
  entry.s = s
  entry.distance += delta
  if (entry.finishedAt === null && entry.distance >= LAPS * track.length) entry.finishedAt = time
}

export const lapOf = (entry: Entry, track: Track): number =>
  Math.max(1, Math.min(LAPS, Math.floor(entry.distance / track.length) + 1))

export const rankEntries = (entries: Entry[]): void => {
  ;[...entries]
    .sort((a, b) => (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity) || b.distance - a.distance)
    .forEach((entry, i) => (entry.rank = i + 1))
}
