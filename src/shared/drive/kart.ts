import type { KartStats } from '../core/roster'
import { edgeOf, locate, PAD_WIDTH, pointAt, type Location, type Track } from '../track/track'

export interface Kart {
  x: number
  y: number
  z: number
  heading: number
  speed: number
  vy: number
  airborne: boolean
  // Side of the current drift: -1 left, 1 right, 0 none.
  drift: number
  charge: number
  // Remaining seconds of each effect.
  boost: number
  spin: number
  slow: number
  shield: number
  index: number
}

export interface Controls {
  throttle: boolean
  brake: boolean
  // From -1 (left) to 1 (right).
  steer: number
  drift: boolean
}

export const IDLE: Controls = { throttle: false, brake: false, steer: 0, drift: false }

const BOOST_FACTOR = 1.4
const SLOW_FACTOR = 0.55
const OFFROAD_FACTOR = 0.55
const REVERSE_SPEED = 10
const BRAKING = 35
const FRICTION = 9
const GRAVITY = 30
const JUMP_SPEED = 9
const DRIFT_SPEED = 14
export const PAD_SECONDS = 0.9
export const MINI_TURBO_CHARGE = 0.9
export const SUPER_TURBO_CHARGE = 2

export const createKart = (track: Track, s: number, lateral = 0): Kart => {
  const { x, y, z, heading } = pointAt(track, s, lateral)
  return {
    x, y, z, heading,
    speed: 0, vy: 0, airborne: false, drift: 0, charge: 0, boost: 0, spin: 0, slow: 0, shield: 0,
    index: locate(track, x, z).index,
  }
}

const approach = (value: number, target: number, step: number) =>
  value < target ? Math.min(value + step, target) : Math.max(value - step, target)

const releaseDrift = (kart: Kart) => {
  if (kart.charge >= SUPER_TURBO_CHARGE) kart.boost = Math.max(kart.boost, 1.4)
  else if (kart.charge >= MINI_TURBO_CHARGE) kart.boost = Math.max(kart.boost, 0.7)
  kart.drift = 0
  kart.charge = 0
}

const updateDrift = (kart: Kart, controls: Controls, dt: number) => {
  if (!kart.drift) {
    if (!controls.drift || kart.airborne || kart.speed < DRIFT_SPEED || Math.abs(controls.steer) < 0.3) return
    kart.drift = Math.sign(controls.steer)
    return
  }
  if (!controls.drift || kart.speed < DRIFT_SPEED * 0.7) return releaseDrift(kart)
  kart.charge += dt * (1 + 0.5 * Math.max(0, controls.steer * kart.drift))
}

const crossed = (before: Location, after: Location, s: number) => before.s < s && after.s >= s && after.s - before.s < 10

const onPad = (track: Track, before: Location, after: Location) =>
  track.pads.some((pad) => crossed(before, after, pad.s) && Math.abs(after.lateral - pad.lateral) < PAD_WIDTH / 2 + 0.5)

const onMud = (track: Track, kart: Kart) => track.mud.some(({ x, z, radius }) => Math.hypot(kart.x - x, kart.z - z) < radius)

const updateSpeed = (kart: Kart, controls: Controls, stats: KartStats, factor: number, dt: number) => {
  const boosted = kart.boost > 0
  const max = stats.topSpeed * (boosted ? BOOST_FACTOR : factor) * (kart.slow > 0 ? SLOW_FACTOR : 1)
  if (kart.speed > max) {
    kart.speed = approach(kart.speed, max, BRAKING * dt)
    return
  }
  if (boosted) kart.speed = approach(kart.speed, max, stats.acceleration * 3 * dt)
  else if (controls.brake) kart.speed = approach(kart.speed, -REVERSE_SPEED, BRAKING * dt)
  else if (controls.throttle) kart.speed = approach(kart.speed, max, stats.acceleration * dt)
  else kart.speed = approach(kart.speed, 0, FRICTION * dt)
}

export const stepKart = (kart: Kart, controls: Controls, stats: KartStats, track: Track, dt: number): void => {
  const spinning = kart.spin > 0
  const applied = spinning ? IDLE : controls
  updateDrift(kart, applied, dt)

  const before = locate(track, kart.x, kart.z, kart.index)
  const offroad = !kart.airborne && (Math.abs(before.lateral) > track.def.width / 2 || onMud(track, kart))
  if (spinning) kart.speed = approach(kart.speed, 0, BRAKING * 0.7 * dt)
  else updateSpeed(kart, applied, stats, offroad ? OFFROAD_FACTOR : 1, dt)

  const grip = Math.max(-1, Math.min(1, kart.speed / 10)) * (kart.airborne ? 0.35 : 1)
  const turn = kart.drift ? kart.drift * 0.7 + applied.steer * 0.45 : applied.steer
  kart.heading -= turn * stats.turning * grip * dt
  kart.x += Math.sin(kart.heading) * kart.speed * dt
  kart.z += Math.cos(kart.heading) * kart.speed * dt

  kart.boost = Math.max(0, kart.boost - dt)
  kart.spin = Math.max(0, kart.spin - dt)
  kart.slow = Math.max(0, kart.slow - dt)
  kart.shield = Math.max(0, kart.shield - dt)

  const after = locate(track, kart.x, kart.z, kart.index)
  kart.index = after.index
  const edge = edgeOf(track)
  if (Math.abs(after.lateral) > edge) {
    if (!track.def.walls) return putBackOnRoad(kart, track, after.s)
    const wall = pointAt(track, after.s, Math.sign(after.lateral) * edge)
    kart.x = wall.x
    kart.z = wall.z
    kart.speed = Math.min(kart.speed, stats.topSpeed * 0.4)
    kart.drift = 0
    kart.charge = 0
  }

  if (!kart.airborne && onPad(track, before, after)) kart.boost = Math.max(kart.boost, PAD_SECONDS)

  const jumped = track.ramps.some((ramp) => crossed(before, after, ramp))
  if (jumped && !kart.airborne && kart.speed > 15 && Math.abs(after.lateral) < track.def.width / 2) {
    kart.airborne = true
    kart.vy = JUMP_SPEED
    kart.boost = Math.max(kart.boost, 0.6)
  }
  if (!kart.airborne) {
    kart.y = after.y
    return
  }
  kart.vy -= GRAVITY * dt
  kart.y += kart.vy * dt
  if (kart.y > after.y) return
  kart.y = after.y
  kart.vy = 0
  kart.airborne = false
}

export const putBackOnRoad = (kart: Kart, track: Track, s: number): void => {
  const { x, y, z, heading } = pointAt(track, s)
  Object.assign(kart, { x, y, z, heading, speed: 0, vy: 0, airborne: false, drift: 0, charge: 0, boost: 0 })
}
