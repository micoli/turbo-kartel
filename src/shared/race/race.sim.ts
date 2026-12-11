import { describe, expect, it } from 'vitest'
import { COUNTDOWN_SECONDS, LAPS } from '../core/config'
import { TRACK_IDS, getTrack } from '../track/tracks'
import type { Difficulty } from './types'
import { World } from './world'

const STEP = 1 / 30
const LIMIT_SECONDS = 300

// Small seeded generator, so that a failing race can be replayed.
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const race = (track: (typeof TRACK_IDS)[number], difficulty: Difficulty, seed: number) => {
  const world = new World(seeded(seed))
  world.add('absent', 'Absent')
  world.configure({ difficulty })
  world.start(track)
  // With its only player gone, the whole grid is driven by the host.
  world.disconnect('absent')
  world.step(COUNTDOWN_SECONDS)
  let elapsed = 0
  while (world.snapshotFor('').phase === 'racing' && elapsed < LIMIT_SECONDS) {
    world.step(STEP)
    elapsed += STEP
  }
  return { elapsed, snapshot: world.snapshotFor('') }
}

const SEEDS = process.env.SIM_SEED ? [Number(process.env.SIM_SEED)] : [1, 2, 3]
const LEVELS: Difficulty[] = process.env.SIM_DIFFICULTY ? [process.env.SIM_DIFFICULTY as Difficulty] : ['easy', 'normal', 'hard']

describe.each(TRACK_IDS)('bot races on %s', (track) => {
  it.each(LEVELS)('no bot gets stuck on %s', (difficulty) => {
    for (const seed of SEEDS) {
      const { elapsed, snapshot } = race(track, difficulty, seed)
      const finishers = snapshot.race!.entries.filter((entry) => entry.finishedAt !== null)
      const best = Math.min(...finishers.map((entry) => entry.finishedAt!))
      console.log(`${track} ${difficulty} seed ${seed}: ${finishers.length}/8 finished, winner in ${best.toFixed(1)}s`)
      expect(elapsed).toBeLessThan(LIMIT_SECONDS)
      // Stragglers may miss the closing deadline, but none may be left behind by a whole lap.
      const { length } = getTrack(track)
      expect(finishers.length).toBeGreaterThanOrEqual(5)
      expect(Math.min(...snapshot.race!.entries.map((entry) => entry.distance))).toBeGreaterThan(length * (LAPS - 1))
    }
  })
})
