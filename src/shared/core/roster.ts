export const DRIVERS = ['raccoon', 'fox', 'crocodile', 'penguin', 'bulldog', 'cat', 'pigeon', 'bear', 'rat', 'shark', 'flamingo'] as const
export type DriverId = (typeof DRIVERS)[number]

export const KARTS = ['sedan', 'barrel', 'icecream', 'trolley', 'limo', 'hearse', 'mixer', 'scooter'] as const
export type KartId = (typeof KARTS)[number]

export const COLORS = ['#e0453a', '#f08c2e', '#f2cc3d', '#4fae54', '#35b7b0', '#3f78d8', '#8a55c9', '#e2619f', '#ececec', '#3a3844'] as const

export interface KartStats {
  topSpeed: number
  acceleration: number
  turning: number
  weight: number
}

// Speeds in metres per second, turning in radians per second.
export const KART_STATS: Record<KartId, KartStats> = {
  sedan: { topSpeed: 32, acceleration: 18, turning: 1.85, weight: 1 },
  barrel: { topSpeed: 30.5, acceleration: 25, turning: 1.95, weight: 0.8 },
  icecream: { topSpeed: 33.5, acceleration: 14, turning: 1.65, weight: 1.45 },
  trolley: { topSpeed: 30.5, acceleration: 20, turning: 2.25, weight: 0.7 },
  limo: { topSpeed: 35, acceleration: 13.5, turning: 1.6, weight: 1.25 },
  hearse: { topSpeed: 33, acceleration: 16.5, turning: 1.8, weight: 1.2 },
  mixer: { topSpeed: 31, acceleration: 15.5, turning: 1.7, weight: 1.5 },
  scooter: { topSpeed: 31, acceleration: 23, turning: 2.15, weight: 0.75 },
}

export interface Look {
  driver: DriverId
  kart: KartId
  color: string
}

const oneOf = <T extends string>(options: readonly T[], value: unknown, fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

export const randomLook = (random: () => number = Math.random): Look => {
  const pick = <T>(options: readonly T[]) => options[Math.floor(random() * options.length)]
  return { driver: pick(DRIVERS), kart: pick(KARTS), color: pick(COLORS) }
}

// Looks come from other devices: anything unknown falls back.
export const sanitizeLook = (value: unknown, fallback: Look = randomLook()): Look => {
  const look = (value ?? {}) as Partial<Look>
  return {
    driver: oneOf(DRIVERS, look.driver, fallback.driver),
    kart: oneOf(KARTS, look.kart, fallback.kart),
    color: oneOf<string>(COLORS, look.color, fallback.color),
  }
}
