import { describe, expect, it } from 'vitest'
import { edgeOf, locate, pointAt } from './track'
import { TRACK_IDS, getTrack } from './tracks'

describe.each(TRACK_IDS)('track %s', (id) => {
  const track = getTrack(id)

  it('locates a point back where it was put', () => {
    for (let s = 1; s < track.length; s += 37) {
      const { x, z } = pointAt(track, s, 3)
      const found = locate(track, x, z)
      expect(Math.abs(found.s - s)).toBeLessThan(2.5)
      expect(found.lateral).toBeCloseTo(3, 0)
    }
  })

  it('never runs two stretches into each other', () => {
    const gap = edgeOf(track) * 1.2
    const apart = Math.ceil(80 / track.step)
    const count = track.samples.length
    track.samples.forEach((a, i) => {
      for (let j = i + apart; j < count && count - j + i >= apart; j++) {
        const b = track.samples[j]
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(gap)
      }
    })
  })
})
