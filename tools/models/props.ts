import { ball, box, cyl, lathe, move, rod, rotate, type Color, type Part } from './kit.ts'

const itembox = (): Part[] => [
  box(0, 0, 0.1, 1.3, 1.3, 1.3, 'glow_cyan'),
  ...[-0.66, 0.66].flatMap((y) => [
    box(0, y, 1.0, 0.55, 0.06, 0.15, 'white'),
    box(0.2, y, 0.76, 0.15, 0.06, 0.25, 'white'),
    box(0, y, 0.62, 0.15, 0.06, 0.2, 'white'),
    box(0, y, 0.34, 0.15, 0.06, 0.15, 'white'),
  ]),
  ...[-0.65, 0.65].flatMap((x) => [-0.65, 0.65].map((y) => box(x, y, 0.08, 0.1, 0.1, 1.34, 'glow_pink'))),
]

const banana = (): Part[] => [
  cyl(0, 0, 0.05, 0.22, 0.45, 'yellow', 7, 0.1),
  cyl(0, 0, 0.5, 0.05, 0.12, 'brown_dark', 6),
  ...[0, 90, 180, 270].map((angle) => rotate(box(0, 0.45, 0, 0.22, 0.7, 0.07, 'yellow', [0.7, 0.9]), angle, 'Z')),
]

const fish = (): Part[] => [
  rod(0, -0.35, 0.7, 0.12, 0.5, 'teal', 'Y', 8, 0.34),
  rod(0, 0.15, 0.7, 0.34, 0.5, 'green', 'Y', 8, 0.14),
  box(0, 0.58, 0.4, 0.08, 0.35, 0.6, 'green_dark', [1, 0.3]),
  box(0, 0.1, 0.98, 0.07, 0.35, 0.22, 'green_dark', [1, 0.3]),
  ball(-0.2, -0.38, 0.82, 0.1, 'white'),
  ball(0.2, -0.38, 0.82, 0.1, 'white'),
  ball(-0.25, -0.45, 0.82, 0.045, 'black'),
  ball(0.25, -0.45, 0.82, 0.045, 'black'),
  box(0, -0.62, 0.6, 0.2, 0.06, 0.06, 'red'),
]

const container = (): Part[] =>
  (['red', 'blue', 'orange'] as Color[]).flatMap((color, level) => {
    const x = level === 2 ? 0.8 : 0
    const z = level * 2.5
    if (level === 2) return [box(x, 0, z, 6, 2.6, 2.4, color)]
    return [box(x, 0, z, 6, 2.6, 2.4, color), ...[-2, -1, 0, 1, 2].flatMap((i) => [-1.33, 1.33].map((y) => box(x + i, y, z + 0.15, 0.15, 0.08, 2.1, 'iron')))]
  })

const crane = (): Part[] => [
  box(0, 0, 0, 3, 3, 0.8, 'iron'),
  box(0, 0, 0.8, 1, 1, 14, 'yellow', [0.7, 0.7]),
  box(4, 0, 14.6, 11, 0.7, 0.6, 'yellow'),
  box(-2.2, 0, 14.2, 1.8, 1.4, 1.2, 'grey'),
  box(0, 0, 15.2, 1.3, 1.3, 1.1, 'glass'),
  box(8.5, 0, 9.5, 0.08, 0.08, 5.1, 'black'),
  box(8.5, 0, 8.3, 2, 1.4, 1.2, 'green_dark'),
]

const drum = (x: number, y: number, z: number, color: Color): Part[] => [
  cyl(x, y, z, 0.6, 1.5, color),
  cyl(x, y, z + 0.35, 0.64, 0.12, 'iron'),
  cyl(x, y, z + 1.05, 0.64, 0.12, 'iron'),
]

const barrel = (): Part[] => [...drum(-0.65, 0, 0, 'blue'), ...drum(0.65, 0.1, 0, 'rust'), ...drum(0, 0.05, 1.5, 'red')]

const crate = (): Part[] => [
  box(0, 0, 0, 2, 2, 2, 'tan'),
  ...[0, 1.8].map((z) => box(0, 0, z, 2.1, 2.1, 0.2, 'brown')),
  move(rotate(box(0, 0, 0, 1.5, 1.5, 1.5, 'brown'), 30, 'Z'), 0.2, 0, 2),
]

const lamp = (): Part[] => [cyl(0, 0, 0, 0.18, 6, 'iron', 8, 0.1), box(0, -0.6, 5.9, 0.12, 1.3, 0.12, 'iron'), ball(0, -1.15, 5.75, 0.35, 'glow_yellow')]

const neon = (): Part[] => [
  box(-2, 0, 0, 0.3, 0.3, 4, 'iron'),
  box(2, 0, 0, 0.3, 0.3, 4, 'iron'),
  box(0, 0, 3.8, 5.6, 0.4, 3, 'black'),
  ...[4.0, 6.5].map((z) => box(0, -0.24, z, 5.2, 0.1, 0.18, 'glow_pink')),
  ...[-1.6, 0, 1.6].flatMap((x) => [box(x, -0.24, 4.5, 1.1, 0.1, 0.2, 'glow_cyan'), box(x, -0.24, 5.2, 0.2, 0.1, 0.9, 'glow_yellow')]),
]

const die = (size: number, z: number, color: Color): Part[] => [
  box(0, 0, z, size, size, size, color),
  ...[[-0.25, 0.25], [0, 0], [0.25, -0.25]].map(([x, h]) => box(x! * size, -size / 2, z + size / 2 + h! * size, size * 0.14, 0.08, size * 0.14, 'black')),
]

const dice = (): Part[] => [...die(2.4, 0, 'white'), ...die(1.4, 2.4, 'red').map((part) => rotate(part, 20, 'Z'))]

const palm = (): Part[] => [
  ...[0, 1, 2, 3].map((i) => cyl(i * 0.15, 0, i * 1.4, 0.35 - i * 0.04, 1.45, i % 2 ? 'brown' : 'brown_dark', 8)),
  ...[0, 60, 120, 180, 240, 300].map((angle) => move(rotate(box(0, 1.4, 0, 0.8, 2.8, 0.15, 'green', [0.3, 0.9]), angle, 'Z'), 0.5, 0, 5.5)),
  ball(0.5, 0, 5.6, 0.5, 'green_dark'),
]

const chips = (): Part[] =>
  [[0, 0, 'red', 9], [1.8, 0.6, 'blue', 6], [-1.5, 0.9, 'green', 4]].flatMap(([x, y, color, count]) =>
    Array.from({ length: count as number }, (_, i) => [
      cyl(x as number, y as number, i * 0.4, 0.95, 0.3, color as Color, 16),
      cyl(x as number, y as number, i * 0.4 + 0.3, 0.9, 0.1, 'white', 16),
    ]).flat(),
  )

const junk = (): Part[] => [
  cyl(0, 0, 0, 2.6, 1.4, 'rust', 7, 1.4),
  cyl(0.2, 0.1, 1.3, 1.5, 1.2, 'iron', 6, 0.4),
  move(rotate(box(0, 0, 0, 2.2, 0.4, 0.4, 'steel'), 35, 'Y'), -0.8, 0.5, 1.6),
  move(rotate(box(0, 0, 0, 1.4, 1.1, 0.3, 'teal'), -25, 'X'), 0.9, -1, 1.2),
  rod(0.3, -0.2, 2.6, 0.5, 0.3, 'tyre', 'X', 10),
]

const tyre = (x: number, y: number, z: number): Part[] => [cyl(x, y, z, 0.8, 0.45, 'tyre', 14), cyl(x, y, z + 0.44, 0.38, 0.03, 'iron', 14)]

const tyres = (): Part[] => [...[0, 0.5, 1, 1.5].flatMap((z) => tyre(0, 0, z)), ...[0, 0.5].flatMap((z) => tyre(1.65, 0.2, z)), ...tyre(-1.6, -0.2, 0)]

const wreck = (): Part[] => [
  box(0, 0, 0.3, 2.2, 4.2, 0.9, 'rust'),
  box(0, 0.3, 1.2, 2, 2, 0.8, 'rust', [0.8, 0.7]),
  box(0, -0.72, 1.35, 1.6, 0.08, 0.5, 'black'),
  rod(-1.1, -1.4, 0.45, 0.45, 0.35, 'tyre', 'X'),
  rod(1.1, 1.4, 0.45, 0.45, 0.35, 'tyre', 'X'),
  move(rotate(box(0, 0, 0, 2, 1.3, 0.12, 'blue'), -40, 'X'), 0, -2, 1.4),
]

const pine = (): Part[] => [
  cyl(0, 0, 0, 0.4, 1.4, 'brown_dark', 8),
  cyl(0, 0, 1.2, 2.2, 2.6, 'green_dark', 8, 0.5),
  cyl(0, 0, 2.9, 1.7, 2.4, 'green_dark', 8, 0.3),
  cyl(0, 0, 4.5, 1.2, 2.2, 'green', 8, 0.02),
  cyl(0, 0, 6.2, 0.35, 0.55, 'snow', 8, 0.02),
]

const rock = (): Part[] => [
  lathe([[2.4, 0], [2.7, 0.9], [1.7, 2.3], [0, 2.9]], 7, 'stone'),
  lathe([[1.2, 0], [1.3, 0.6], [0, 1.4]], 6, 'grey', 2.4, 0.8),
]

const cabin = (): Part[] => [
  box(0, 0, 0, 5, 4, 2.8, 'brown'),
  box(0, 0, 2.8, 5.6, 4.6, 2, 'red', [1, 0.05]),
  box(0, -2.02, 0, 1.1, 0.08, 1.9, 'brown_dark'),
  ...[-1.6, 1.6].map((x) => box(x, -2.02, 1.0, 0.9, 0.08, 0.9, 'glow_yellow')),
  box(1.6, 0.8, 3.2, 0.7, 0.7, 1.8, 'stone'),
]

// Spans a road 20 m wide; the game stretches it to the width of the track.
const arch = (): Part[] => [
  box(-11, 0, 0, 1, 1, 7, 'iron'),
  box(11, 0, 0, 1, 1, 7, 'iron'),
  box(0, 0, 6, 23, 0.6, 1.6, 'black'),
  ...Array.from({ length: 22 }, (_, i) => box(-10.5 + i, -0.34, 6.1 + (i % 2) * 0.7, 1, 0.08, 0.7, 'white')),
  ...[-8, -4, 0, 4, 8].map((x) => ball(x, 0, 7.9, 0.3, 'glow_red')),
]

// One metre wide; the game stretches it across the road.
const ramp = (): Part[] => [
  {
    ...box(0, 0, 0, 1, 4, 0.9, 'orange'),
    vertices: [[-0.5, -2, 0.9], [0.5, -2, 0.9], [0.5, 2, 0.02], [-0.5, 2, 0.02], [-0.5, -2, 0.95], [0.5, -2, 0.95], [0.5, 2, 0.08], [-0.5, 2, 0.08]],
  },
]

export const ITEM_MODELS: Record<string, () => Part[]> = { itembox, banana, fish }

export const SCENERY_MODELS: Record<string, () => Part[]> = {
  container, crane, barrel, crate, lamp, neon, dice, palm, chips, junk, tyres, wreck, pine, rock, cabin, arch, ramp,
}
