import { describe, expect, it } from 'vitest'
import { KART_STATS } from '../core/roster'
import { getTrack } from '../track/tracks'
import { locate } from '../track/track'
import { takeHit, useVest } from './effects'
import { createKart, IDLE, stepKart, type Controls, type Kart } from './kart'

const track = getTrack('docks')
const stats = KART_STATS.sedan

const drive = (kart: Kart, controls: Partial<Controls>, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 60) stepKart(kart, { ...IDLE, ...controls }, stats, track, 1 / 60)
}

describe('kart', () => {
  it('reaches its top speed and no more', () => {
    const kart = createKart(track, 0)
    drive(kart, { throttle: true }, 2.5)
    expect(kart.speed).toBeCloseTo(stats.topSpeed, 0)
  })

  it('turns right when steering right', () => {
    const kart = createKart(track, 0)
    drive(kart, { throttle: true, steer: 1 }, 0.8)
    expect(locate(track, kart.x, kart.z).lateral).toBeLessThan(0)
  })

  it('releases a mini-turbo after a long drift', () => {
    const kart = createKart(track, 0)
    drive(kart, { throttle: true }, 1.5)
    drive(kart, { throttle: true, steer: 0.5, drift: true }, 1 / 60)
    drive(kart, { throttle: true, steer: -1, drift: true }, 1.1)
    drive(kart, { throttle: true }, 1 / 60)
    expect(kart.boost).toBeGreaterThan(0)
  })

  it('gets a boost from driving over a pad', () => {
    const pad = track.pads[0]
    const kart = createKart(track, pad.s - 8, pad.lateral)
    kart.speed = 20
    drive(kart, { throttle: true }, 0.5)
    expect(kart.boost).toBeGreaterThan(0)
  })

  it('gets no boost from driving beside a pad', () => {
    const pad = track.pads[1]
    const kart = createKart(track, pad.s - 8, -pad.lateral)
    kart.speed = 20
    drive(kart, { throttle: true }, 0.5)
    expect(kart.boost).toBe(0)
  })

  it('is held back by walls', () => {
    const kart = createKart(track, 0)
    kart.heading += Math.PI / 2
    drive(kart, { throttle: true }, 4)
    expect(Math.abs(locate(track, kart.x, kart.z).lateral)).toBeLessThan(track.def.width / 2 + 7)
  })

  it('lets a vest take one blow', () => {
    const kart = createKart(track, 0)
    useVest(kart)
    takeHit(kart)
    expect(kart.spin).toBe(0)
    takeHit(kart)
    expect(kart.spin).toBeGreaterThan(0)
  })
})
