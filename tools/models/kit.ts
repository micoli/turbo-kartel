import { box as boxPart, lathe as lathePart, move, prism, rotate, type Part, type Vec3 } from './mesh.ts'
import { Palette } from './palette.ts'

// Units are metres, Z up, front on -Y; each model stands on z = 0.
export const palette = new Palette([
  ['white', '#f4f4f0', 0, 0.5], ['black', '#1d1b22', 0, 0.6], ['tyre', '#26252b', 0, 0.9], ['grey', '#8b909b', 0, 0.6],
  ['steel', '#c3cad4', 0.5, 0.35], ['iron', '#50535e', 0.4, 0.5], ['gold', '#e8b93f', 0.5, 0.35], ['cream', '#f1e3c2', 0, 0.8],
  ['red', '#d33a34', 0, 0.6], ['orange', '#ee8a2d', 0, 0.7], ['yellow', '#f6d13c', 0, 0.6], ['green', '#4a9d4c', 0, 0.8],
  ['green_dark', '#2c6b40', 0, 0.8], ['teal', '#2f9d9a', 0, 0.7], ['blue', '#3768c4', 0, 0.7], ['purple', '#7d4cc0', 0, 0.7],
  ['pink', '#f08ab8', 0, 0.7], ['brown', '#8a5a36', 0, 0.8], ['brown_dark', '#573620', 0, 0.85], ['tan', '#c99a68', 0, 0.8],
  ['fur_grey', '#7f8089', 0, 0.9], ['fur_dark', '#3c3b44', 0, 0.9], ['pigeon', '#9aa7c0', 0, 0.8], ['croc', '#6aa646', 0, 0.8],
  ['rust', '#a4552e', 0.2, 0.7], ['stone', '#9d978b', 0, 0.95], ['snow', '#eef3f7', 0, 0.8], ['glass', '#a9ddf0', 0.2, 0.15],
  ['glow_yellow', '#ffd75a', 0, 0.5, 0.9], ['glow_pink', '#ff4fb0', 0, 0.5, 1], ['glow_cyan', '#4fe6ff', 0, 0.5, 1], ['glow_red', '#ff5238', 0, 0.5, 0.8],
])

export type Color = Parameters<typeof palette.index>[0]

export const box = (x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Color, taper?: readonly [number, number]) =>
  boxPart([sx, sy, sz], [x, y, z], palette.index(color), taper)

export const cyl = (x: number, y: number, z: number, r: number, h: number, color: Color, sides = 12, top?: number) =>
  prism(sides, r, h, [x, y, z], palette.index(color), top)

export const lathe = (profile: readonly (readonly [number, number])[], segments: number, color: Color, x = 0, y = 0, z = 0) =>
  lathePart(profile, segments, [x, y, z], palette.index(color))

export const ball = (x: number, y: number, z: number, r: number, color: Color, segments = 10) =>
  lathe([0, 1, 2, 3, 4, 5, 6].map((i) => [r * Math.sin((Math.PI * i) / 6), -r * Math.cos((Math.PI * i) / 6)] as const), segments, color, x, y, z)

// A cylinder lying along X or Y, centred on the given point.
export const rod = (x: number, y: number, z: number, r: number, length: number, color: Color, axis: 'X' | 'Y', sides = 12, top?: number): Part =>
  move(rotate(cyl(0, 0, -length / 2, r, length, color, sides, top), 90, axis === 'X' ? 'Y' : 'X'), x, y, z)

export const named = (name: string, pivot: Vec3, parts: readonly Part[]): Part[] => parts.map((part) => ({ ...part, node: { name, pivot } }))

// Parts the game repaints with the racer's colour.
export const painted = (...parts: Part[]): Part[] => named('colour', [0, 0, 0], parts)

// An empty node marking where the game seats the driver.
export const seat = (x: number, y: number, z: number): Part => ({ vertices: [], faces: [], color: 0, node: { name: 'seat', pivot: [x, y, z] } })

export const wheel = (index: number, x: number, y: number, r: number, width: number): Part[] =>
  named(`wheel_${index}`, [x, y, r], [
    rod(x, y, r, r, width, 'tyre', 'X', 14),
    rod(x, y, r, r * 0.5, width + 0.03, 'steel', 'X', 8),
    box(x, y, r - r * 0.12, width + 0.05, r * 1.1, r * 0.24, 'iron'),
  ])

export const wheels = (halfWidth: number, front: number, rear: number, r: number, width = 0.3): Part[] =>
  [[-halfWidth, front], [halfWidth, front], [-halfWidth, rear], [halfWidth, rear]].flatMap(([x, y], i) => wheel(i, x!, y!, r, width))

export { move, rotate, type Part }
