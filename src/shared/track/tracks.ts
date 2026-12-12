import { buildTrack, type Track, type TrackDef, type TrackId } from './track'

const DEFS: Record<TrackId, TrackDef> = {
  docks: {
    id: 'docks',
    width: 18,
    points: [
      [0, -40, 0], [0, 50, 0], [20, 110, 0], [80, 130, 0], [140, 105, 0], [155, 40, 0], [130, -10, 0],
      [155, -70, 0], [120, -120, 0], [50, -125, 0], [10, -95, 0],
    ],
    walls: true,
    boxes: [0.22, 0.55, 0.82],
    ramps: [],
    pads: [[0.08, 0], [0.4, -0.6], [0.68, 0.6]],
    mud: [],
    theme: { sky: '#8fc4e8', ground: '#5b6470', road: '#3a3d45', edge: '#f2cc3d', sun: 1.8, ambient: 1.1 },
    scenery: ['container', 'barrel', 'container', 'crane', 'crate', 'lamp'],
  },
  casino: {
    id: 'casino',
    width: 15,
    points: [
      [0, -30, 0], [0, 50, 0], [25, 82, 0], [65, 75, 0], [75, 40, 0], [105, 25, 0], [140, 55, 0], [175, 45, 0],
      [180, -5, 0], [140, -30, 0], [150, -75, 0], [115, -100, 0], [75, -75, 0], [45, -95, 0], [8, -75, 0],
    ],
    walls: true,
    boxes: [0.18, 0.47, 0.76],
    ramps: [],
    pads: [[0.08, 0], [0.34, 0.6], [0.6, -0.6]],
    mud: [],
    theme: { sky: '#1b1440', ground: '#241c3d', road: '#33304a', edge: '#ff4fb0', sun: 0.9, ambient: 1.5 },
    scenery: ['neon', 'lamp', 'dice', 'neon', 'palm', 'chips'],
  },
  dump: {
    id: 'dump',
    width: 17,
    points: [
      [0, -40, 0], [0, 40, 0], [-15, 95, 3], [30, 135, 5], [85, 110, 2], [80, 60, 0], [125, 45, 0], [175, 70, 4],
      [200, 20, 6], [165, -35, 2], [110, -40, 0], [95, -95, 0], [40, -115, 0], [5, -90, 0],
    ],
    walls: true,
    boxes: [0.15, 0.44, 0.7],
    ramps: [0.08, 0.5, 0.78],
    pads: [[0.065, 0], [0.47, 0], [0.86, 0.6]],
    mud: [[0.24, 0.5, 5], [0.34, -0.4, 6], [0.62, 0.1, 5], [0.9, -0.5, 5]],
    theme: { sky: '#c9b98f', ground: '#7a6843', road: '#5a4a36', edge: '#c26238', sun: 1.7, ambient: 1.0 },
    scenery: ['junk', 'tyres', 'barrel', 'junk', 'wreck', 'crate'],
  },
  pass: {
    id: 'pass',
    width: 16,
    points: [
      [0, -50, 0], [0, 45, 3], [30, 100, 10], [90, 115, 18], [125, 75, 22], [100, 30, 20], [135, -10, 17],
      [195, 0, 14], [220, -55, 10], [180, -110, 6], [115, -90, 4], [65, -125, 2], [15, -105, 0],
    ],
    walls: false,
    boxes: [0.2, 0.5, 0.8],
    ramps: [0.64],
    pads: [[0.1, 0], [0.4, -0.6], [0.62, 0]],
    mud: [],
    theme: { sky: '#a9d4f5', ground: '#4d7a4a', road: '#55575f', edge: '#f4f4f0', sun: 2, ambient: 1.0 },
    scenery: ['pine', 'rock', 'pine', 'pine', 'rock', 'cabin'],
  },
}

export const TRACK_IDS = Object.keys(DEFS) as TrackId[]

const built = new Map<TrackId, Track>()

export const getTrack = (id: TrackId): Track => {
  const found = built.get(id) ?? buildTrack(DEFS[id])
  built.set(id, found)
  return found
}
