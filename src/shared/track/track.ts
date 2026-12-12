export type TrackId = 'docks' | 'casino' | 'dump' | 'pass'

export interface TrackTheme {
  sky: string
  ground: string
  road: string
  edge: string
  sun: number
  ambient: number
}

export interface TrackDef {
  id: TrackId
  width: number
  // Control points of the closed centre line: x, z, height.
  points: readonly (readonly [number, number, number])[]
  // Beyond the shoulder, walls hold the kart back; without them it falls and is put back on the road.
  walls: boolean
  // Positions along the lap, from 0 to 1.
  boxes: readonly number[]
  ramps: readonly number[]
  // Position along the lap, offset across the road from -1 to 1.
  pads: readonly (readonly [number, number])[]
  // Position along the lap, offset across the road from -1 to 1, radius in metres.
  mud: readonly (readonly [number, number, number])[]
  theme: TrackTheme
  scenery: readonly string[]
}

export interface Sample {
  x: number
  y: number
  z: number
  dx: number
  dz: number
}

export interface Spot {
  x: number
  y: number
  z: number
}

export interface Mud {
  x: number
  z: number
  radius: number
}

export interface Pad {
  s: number
  lateral: number
}

export interface Track {
  def: TrackDef
  samples: Sample[]
  step: number
  length: number
  boxes: Spot[]
  ramps: number[]
  pads: Pad[]
  mud: Mud[]
}

export interface Location {
  index: number
  // Distance along the lap.
  s: number
  // Distance from the centre line, positive to the left.
  lateral: number
  y: number
}

export interface Pose extends Spot {
  heading: number
}

const SPACING = 2
const SHOULDER = 6
const BOXES_PER_ROW = 4
const SEARCH = 12
const LOST_DISTANCE = 40
export const PAD_WIDTH = 5
export const PAD_LENGTH = 6

export const edgeOf = (track: Track) => track.def.width / 2 + SHOULDER

type Point = readonly [number, number, number]

const catmullRom = (a: Point, b: Point, c: Point, d: Point, t: number): Point => {
  const axis = (i: 0 | 1 | 2) =>
    0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)
  return [axis(0), axis(1), axis(2)]
}

// The spline is first cut finely, then resampled at a constant spacing so that an index is a distance.
const resample = (points: TrackDef['points']) => {
  const fine = points.flatMap((_, i) => {
    const at = (offset: number) => points[(i + offset + points.length) % points.length]
    return Array.from({ length: 64 }, (_, k) => catmullRom(at(-1), at(0), at(1), at(2), k / 64))
  })
  const spans = fine.map((from, i) => {
    const to = fine[(i + 1) % fine.length]
    return Math.hypot(to[0] - from[0], to[1] - from[1])
  })
  const length = spans.reduce((sum, span) => sum + span, 0)
  const count = Math.round(length / SPACING)
  const step = length / count
  const spots: Point[] = []
  let walked = 0
  let i = 0
  for (let k = 0; k < count; k++) {
    while (walked + spans[i] < k * step) walked += spans[i++]
    const from = fine[i]
    const to = fine[(i + 1) % fine.length]
    const t = (k * step - walked) / spans[i]
    spots.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t])
  }
  return { spots, step, length }
}

export const buildTrack = (def: TrackDef): Track => {
  const { spots, step, length } = resample(def.points)
  const samples = spots.map(([x, z, y], i) => {
    const next = spots[(i + 1) % spots.length]
    const previous = spots[(i - 1 + spots.length) % spots.length]
    const dx = next[0] - previous[0]
    const dz = next[1] - previous[1]
    const norm = Math.hypot(dx, dz)
    return { x, y, z, dx: dx / norm, dz: dz / norm }
  })
  const track: Track = { def, samples, step, length, boxes: [], ramps: def.ramps.map((t) => t * length),
    pads: def.pads.map(([t, offset]) => ({ s: t * length, lateral: offset * (def.width / 2 - PAD_WIDTH / 2) })),
    mud: [],
  }
  const half = def.width / 2
  track.boxes = def.boxes.flatMap((t) =>
    Array.from({ length: BOXES_PER_ROW }, (_, i) => {
      const { x, y, z } = pointAt(track, t * length, (i / (BOXES_PER_ROW - 1) - 0.5) * half * 1.4)
      return { x, y, z }
    }),
  )
  track.mud = def.mud.map(([t, offset, radius]) => {
    const { x, z } = pointAt(track, t * length, offset * half)
    return { x, z, radius }
  })
  return track
}

export const wrapDistance = (track: Track, s: number) => ((s % track.length) + track.length) % track.length

export const pointAt = (track: Track, s: number, lateral = 0): Pose => {
  const position = wrapDistance(track, s) / track.step
  const index = Math.floor(position) % track.samples.length
  const from = track.samples[index]
  const to = track.samples[(index + 1) % track.samples.length]
  const t = position - Math.floor(position)
  return {
    x: from.x + (to.x - from.x) * t + from.dz * lateral,
    y: from.y + (to.y - from.y) * t,
    z: from.z + (to.z - from.z) * t - from.dx * lateral,
    heading: Math.atan2(from.dx, from.dz),
  }
}

const squared = (sample: Sample, x: number, z: number) => (sample.x - x) ** 2 + (sample.z - z) ** 2

const nearestAmong = (track: Track, x: number, z: number, from: number, count: number) => {
  let best = 0
  let distance = Infinity
  for (let k = 0; k < count; k++) {
    const index = (from + k + track.samples.length) % track.samples.length
    const d = squared(track.samples[index], x, z)
    if (d >= distance) continue
    best = index
    distance = d
  }
  return { best, distance }
}

// Searching around the last known sample keeps a kart on its own stretch where two stretches run close.
export const locate = (track: Track, x: number, z: number, hint?: number): Location => {
  let found = hint === undefined ? null : nearestAmong(track, x, z, hint - SEARCH, SEARCH * 2 + 1)
  if (!found || found.distance > LOST_DISTANCE ** 2) found = nearestAmong(track, x, z, 0, track.samples.length)
  const index = found.best
  const sample = track.samples[index]
  const along = (x - sample.x) * sample.dx + (z - sample.z) * sample.dz
  const lateral = (x - sample.x) * sample.dz - (z - sample.z) * sample.dx
  const neighbour = track.samples[(index + (along < 0 ? -1 : 1) + track.samples.length) % track.samples.length]
  const t = Math.min(Math.abs(along) / track.step, 1)
  return {
    index,
    s: wrapDistance(track, index * track.step + along),
    lateral,
    y: sample.y + (neighbour.y - sample.y) * t,
  }
}
