import { pointAt, locate, wrapDistance, type Track } from '../track/track'
import type { Entity, Entry, ItemKind } from './types'

const FISH_SPEED = 48
const FISH_LIFETIME = 7
const BANANA_LIFETIME = 60
const OWNER_IMMUNITY = 0.8
export const HIT_RADIUS = 2

// Odds for the leader and for the last racer; places in between are blended.
const ODDS: Record<ItemKind, [number, number]> = {
  banana: [0.4, 0.05],
  vest: [0.3, 0.05],
  fish: [0.2, 0.3],
  nitro: [0.1, 0.4],
  raid: [0, 0.2],
}

export const rollItem = (rank: number, racers: number, random: () => number): ItemKind => {
  const behind = racers > 1 ? (rank - 1) / (racers - 1) : 0
  const weights = (Object.keys(ODDS) as ItemKind[]).map((kind) => {
    const [first, last] = ODDS[kind]
    return [kind, first + (last - first) * behind] as const
  })
  let draw = random() * weights.reduce((sum, [, weight]) => sum + weight, 0)
  return (weights.find(([, weight]) => (draw -= weight) < 0) ?? weights[0])[0]
}

export const dropBanana = (id: number, track: Track, entry: Entry): Entity => {
  const { x, z, y, heading, index } = entry.kart
  const behind = { x: x - Math.sin(heading) * 4, z: z - Math.cos(heading) * 4 }
  const { s, lateral } = locate(track, behind.x, behind.z, index)
  return { id, kind: 'banana', owner: entry.id, target: null, ...behind, y, s, lateral, age: 0 }
}

export const launchFish = (id: number, track: Track, entry: Entry, target: string | null): Entity => {
  const { x, y, z, index } = entry.kart
  const { s, lateral } = locate(track, x, z, index)
  return { id, kind: 'fish', owner: entry.id, target, x, y, z, s: wrapDistance(track, s + 4), lateral, age: 0 }
}

export const stepEntity = (entity: Entity, track: Track, target: Entry | undefined, dt: number): boolean => {
  entity.age += dt
  if (entity.kind === 'banana') return entity.age < BANANA_LIFETIME
  entity.s = wrapDistance(track, entity.s + FISH_SPEED * dt)
  if (target) {
    const aimed = locate(track, target.kart.x, target.kart.z, target.kart.index).lateral
    entity.lateral += Math.max(-8 * dt, Math.min(8 * dt, aimed - entity.lateral))
  }
  const { x, y, z } = pointAt(track, entity.s, entity.lateral)
  Object.assign(entity, { x, y, z })
  return entity.age < FISH_LIFETIME
}

export const touches = (entity: Entity, racer: Entry): boolean => {
  if (entity.owner === racer.id && entity.age < OWNER_IMMUNITY) return false
  if (Math.abs(entity.y - racer.kart.y) > 2) return false
  return Math.hypot(entity.x - racer.kart.x, entity.z - racer.kart.z) < HIT_RADIUS
}
