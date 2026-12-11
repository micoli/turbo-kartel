import type { Kart } from './kart'

const KART_RADIUS = 1.3

// Only moves `kart`: each simulator is responsible for its own karts, the lighter one giving way more.
export const bump = (kart: Kart, weight: number, other: Kart, otherWeight: number): void => {
  const dx = kart.x - other.x
  const dz = kart.z - other.z
  const distance = Math.hypot(dx, dz)
  if (distance >= KART_RADIUS * 2 || distance < 0.001 || Math.abs(kart.y - other.y) > 2) return
  const push = (KART_RADIUS * 2 - distance) * (otherWeight / (weight + otherWeight))
  kart.x += (dx / distance) * push
  kart.z += (dz / distance) * push
  kart.speed *= 1 - 0.01 * (otherWeight / weight)
}
