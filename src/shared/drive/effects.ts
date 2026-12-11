import type { Kart } from './kart'

export const NITRO_SECONDS = 1.6
export const VEST_SECONDS = 9
const SPIN_SECONDS = 1.2
const RAID_SECONDS = 3.5

export const useNitro = (kart: Kart) => {
  kart.boost = Math.max(kart.boost, NITRO_SECONDS)
}

export const useVest = (kart: Kart) => {
  kart.shield = VEST_SECONDS
}

// A vest takes one blow and is then used up.
const shielded = (kart: Kart) => {
  if (kart.shield <= 0) return false
  kart.shield = 0
  return true
}

export const takeHit = (kart: Kart) => {
  if (shielded(kart)) return
  kart.spin = SPIN_SECONDS
  kart.speed *= 0.35
  kart.boost = 0
  kart.drift = 0
  kart.charge = 0
}

export const takeRaid = (kart: Kart) => {
  if (shielded(kart)) return
  kart.slow = RAID_SECONDS
  kart.boost = 0
}
