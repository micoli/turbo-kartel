import { ball, box, cyl, named, painted, rod, type Color, type Part } from './kit.ts'

const NECK = 0.62
const HEAD = 0.95

// Seated behind the wheel, the origin under the backside. The jacket takes the racer's colour.
const body = (fur: Color, paw: Color): Part[] => [
  ...painted(
    box(0, 0, 0.05, 0.6, 0.42, 0.55, 'white', [0.8, 0.85]),
    box(-0.35, -0.18, 0.34, 0.16, 0.45, 0.16, 'white'),
    box(0.35, -0.18, 0.34, 0.16, 0.45, 0.16, 'white'),
  ),
  ball(-0.28, -0.42, 0.42, 0.11, paw),
  ball(0.28, -0.42, 0.42, 0.11, paw),
  box(0, -0.215, 0.28, 0.12, 0.02, 0.28, 'black', [0.4, 1]),
  cyl(0, 0, 0.55, 0.14, 0.14, fur, 8),
]

const eyes = (z = HEAD + 0.07, y = -0.31, spread = 0.13): Part[] =>
  [-spread, spread].flatMap((x) => [ball(x, y, z, 0.075, 'white', 8), ball(x, y - 0.06, z, 0.037, 'black', 6)])

const ears = (color: Color, inner: Color, spread: number, height: number): Part[] =>
  [-spread, spread].flatMap((x) => [cyl(x, 0, HEAD + 0.24, 0.12, height, color, 4, 0.01), cyl(x, -0.05, HEAD + 0.25, 0.06, height * 0.7, inner, 4, 0.01)])

const roundEars = (color: Color, inner: Color, spread: number): Part[] =>
  [-spread, spread].flatMap((x) => [ball(x, 0, HEAD + 0.31, 0.13, color, 8), ball(x, -0.08, HEAD + 0.31, 0.07, inner, 8)])

const fedora = (color: Color, band: Color): Part[] => [
  cyl(0, 0, HEAD + 0.28, 0.4, 0.04, color, 14),
  cyl(0, 0, HEAD + 0.32, 0.25, 0.2, color, 14, 0.21),
  cyl(0, 0, HEAD + 0.33, 0.26, 0.05, band, 14),
]

const character = (fur: Color, paw: Color, head: Part[]): Part[] => [...body(fur, paw), ...named('head', [0, 0, NECK], head)]

const raccoon = () =>
  character('fur_grey', 'fur_dark', [
    ball(0, 0, HEAD, 0.36, 'fur_grey'),
    box(0, -0.29, HEAD, 0.52, 0.1, 0.15, 'fur_dark'),
    ...eyes(HEAD + 0.07, -0.34),
    ball(0, -0.31, HEAD - 0.13, 0.16, 'white'),
    ball(0, -0.47, HEAD - 0.1, 0.055, 'black'),
    ...ears('fur_dark', 'white', 0.23, 0.2),
  ])

const fox = () =>
  character('orange', 'brown_dark', [
    ball(0, 0, HEAD, 0.35, 'orange'),
    ...eyes(),
    box(-0.2, -0.22, HEAD - 0.22, 0.22, 0.16, 0.18, 'white'),
    box(0.2, -0.22, HEAD - 0.22, 0.22, 0.16, 0.18, 'white'),
    rod(0, -0.42, HEAD - 0.1, 0.05, 0.28, 'orange', 'Y', 8, 0.14),
    ball(0, -0.57, HEAD - 0.1, 0.06, 'black'),
    ...ears('orange', 'brown_dark', 0.22, 0.34),
  ])

const crocodile = () =>
  character('croc', 'croc', [
    ball(0, 0, HEAD, 0.33, 'croc'),
    box(0, -0.45, HEAD - 0.14, 0.34, 0.55, 0.13, 'croc', [0.85, 1]),
    box(0, -0.43, HEAD - 0.24, 0.3, 0.5, 0.09, 'green_dark'),
    ...[-0.14, 0.14].flatMap((x) => [-0.65, -0.52, -0.39].map((y) => box(x, y, HEAD - 0.18, 0.05, 0.05, 0.06, 'white'))),
    ball(-0.09, -0.69, HEAD, 0.04, 'green_dark'),
    ball(0.09, -0.69, HEAD, 0.04, 'green_dark'),
    ball(-0.16, -0.14, HEAD + 0.26, 0.13, 'croc'),
    ball(0.16, -0.14, HEAD + 0.26, 0.13, 'croc'),
    ...eyes(HEAD + 0.28, -0.24, 0.16),
    ...[0.1, 0.22].map((y) => cyl(0, y, HEAD + 0.24, 0.07, 0.13, 'green_dark', 4, 0.01)),
  ])

const penguin = () =>
  character('fur_dark', 'orange', [
    ball(0, 0, HEAD, 0.35, 'fur_dark'),
    ball(-0.11, -0.18, HEAD, 0.2, 'white'),
    ball(0.11, -0.18, HEAD, 0.2, 'white'),
    ...eyes(HEAD + 0.08, -0.34, 0.12),
    rod(0, -0.46, HEAD - 0.07, 0.02, 0.24, 'orange', 'Y', 8, 0.1),
    ...fedora('black', 'red'),
  ])

const bulldog = () =>
  character('tan', 'cream', [
    ball(0, 0, HEAD, 0.38, 'tan'),
    ...eyes(HEAD + 0.1, -0.33),
    ball(-0.14, -0.31, HEAD - 0.13, 0.17, 'cream'),
    ball(0.14, -0.31, HEAD - 0.13, 0.17, 'cream'),
    ball(0, -0.47, HEAD - 0.04, 0.08, 'black'),
    box(0, -0.36, HEAD - 0.34, 0.26, 0.14, 0.1, 'tan'),
    box(-0.09, -0.43, HEAD - 0.26, 0.05, 0.04, 0.08, 'white'),
    box(0.09, -0.43, HEAD - 0.26, 0.05, 0.04, 0.08, 'white'),
    box(-0.36, -0.02, HEAD, 0.1, 0.22, 0.28, 'brown'),
    box(0.36, -0.02, HEAD, 0.1, 0.22, 0.28, 'brown'),
    ...fedora('brown_dark', 'gold'),
  ])

const cat = () =>
  character('fur_dark', 'white', [
    ball(0, 0, HEAD, 0.35, 'fur_dark'),
    ...[-0.13, 0.13].flatMap((x) => [ball(x, -0.3, HEAD + 0.06, 0.09, 'glow_yellow', 8), box(x, -0.39, HEAD + 0.0, 0.03, 0.02, 0.12, 'black')]),
    ball(-0.07, -0.33, HEAD - 0.12, 0.1, 'white'),
    ball(0.07, -0.33, HEAD - 0.12, 0.1, 'white'),
    ball(0, -0.44, HEAD - 0.08, 0.035, 'pink'),
    ...[-0.1, -0.16].flatMap((dz) => [box(-0.32, -0.32, HEAD + dz, 0.3, 0.012, 0.012, 'white'), box(0.32, -0.32, HEAD + dz, 0.3, 0.012, 0.012, 'white')]),
    ...ears('fur_dark', 'pink', 0.22, 0.27),
  ])

const pigeon = () =>
  character('pigeon', 'orange', [
    ball(0, 0, HEAD, 0.32, 'pigeon'),
    cyl(0, 0, NECK, 0.2, 0.14, 'teal', 10, 0.16),
    cyl(0, 0, NECK + 0.08, 0.18, 0.08, 'purple', 10),
    ...[-0.2, 0.2].flatMap((x) => [ball(x, -0.2, HEAD + 0.07, 0.1, 'orange', 8), ball(x * 1.15, -0.28, HEAD + 0.07, 0.045, 'black', 6)]),
    rod(0, -0.4, HEAD - 0.05, 0.015, 0.22, 'iron', 'Y', 6, 0.09),
    ball(0, -0.31, HEAD + 0.01, 0.065, 'white', 8),
    ...[-0.08, 0, 0.08].map((x) => box(x, 0, HEAD + 0.28, 0.04, 0.06, 0.16, 'pigeon', [0.4, 0.4])),
  ])

const bear = () =>
  character('brown', 'brown_dark', [
    ball(0, 0, HEAD, 0.39, 'brown'),
    ...eyes(HEAD + 0.08, -0.33, 0.14),
    ball(0, -0.32, HEAD - 0.12, 0.18, 'tan'),
    ball(0, -0.49, HEAD - 0.07, 0.065, 'black'),
    ...roundEars('brown', 'tan', 0.29),
    box(-0.14, -0.4, HEAD + 0.05, 0.2, 0.03, 0.11, 'black'),
    box(0.14, -0.4, HEAD + 0.05, 0.2, 0.03, 0.11, 'black'),
    box(0, -0.4, HEAD + 0.1, 0.12, 0.02, 0.025, 'gold'),
  ])

const rat = () =>
  character('stone', 'pink', [
    ball(0, 0, HEAD, 0.33, 'stone'),
    rod(0, -0.4, HEAD - 0.08, 0.05, 0.3, 'stone', 'Y', 8, 0.15),
    ball(0, -0.56, HEAD - 0.08, 0.05, 'pink'),
    ...eyes(HEAD + 0.07, -0.27, 0.12),
    ...[-0.27, 0.27].flatMap((x) => [ball(x, 0, HEAD + 0.3, 0.17, 'stone', 8), ball(x, -0.07, HEAD + 0.3, 0.1, 'pink', 8)]),
    ...[-0.04, -0.1].flatMap((dz) => [box(-0.22, -0.47, HEAD + dz, 0.3, 0.012, 0.012, 'black'), box(0.22, -0.47, HEAD + dz, 0.3, 0.012, 0.012, 'black')]),
    rod(0.12, -0.46, HEAD - 0.2, 0.012, 0.22, 'tan', 'X', 4),
  ])

const shark = () =>
  character('grey', 'white', [
    ball(0, 0, HEAD, 0.36, 'grey'),
    box(0, -0.27, HEAD - 0.14, 0.44, 0.16, 0.2, 'white'),
    box(0, -0.36, HEAD - 0.07, 0.38, 0.02, 0.04, 'black'),
    ...[-0.13, -0.045, 0.045, 0.13].map((x) => cyl(x, -0.36, HEAD - 0.11, 0.025, 0.06, 'white', 3, 0.002)),
    ...eyes(HEAD + 0.1, -0.29, 0.17),
    box(0, 0.08, HEAD + 0.44, 0.06, 0.32, 0.3, 'grey', [1, 0.3]),
    ...[-0.34, 0.34].flatMap((x) => [-0.02, 0.06].map((y) => box(x, y, HEAD - 0.03, 0.01, 0.025, 0.14, 'fur_dark'))),
  ])

const flamingo = () =>
  character('pink', 'pink', [
    cyl(0, 0, NECK, 0.1, 0.32, 'pink', 8, 0.08),
    ball(0, 0, HEAD, 0.28, 'pink'),
    rod(0, -0.36, HEAD - 0.05, 0.06, 0.22, 'white', 'Y', 8, 0.1),
    ball(0, -0.48, HEAD - 0.08, 0.06, 'black', 8),
    box(0, -0.25, HEAD + 0.07, 0.5, 0.04, 0.12, 'black'),
    ...[-0.12, 0.12].map((x) => box(x, -0.275, HEAD + 0.07, 0.17, 0.02, 0.1, 'glow_pink')),
    ...[-0.05, 0.05].map((x) => box(x, 0.06, HEAD + 0.3, 0.04, 0.1, 0.16, 'pink', [0.5, 0.5])),
  ])

export const DRIVER_MODELS: Record<string, () => Part[]> = { raccoon, fox, crocodile, penguin, bulldog, cat, pigeon, bear, rat, shark, flamingo }
