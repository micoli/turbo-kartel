// Standard mapping: A or right trigger accelerates, left trigger brakes, right bumper drifts,
// X, Y and B launch the three item slots, left bumper looks back.
const ITEM_BUTTONS = [2, 3, 1]
const DEAD_ZONE = 0.18

export interface PadState {
  steer: number
  throttle: boolean
  brake: boolean
  drift: boolean
  rear: boolean
  items: number[]
}

const held = new Set<number>()

export const readGamepad = (): PadState | null => {
  const pad = navigator.getGamepads?.().find((candidate) => candidate?.mapping === 'standard')
  if (!pad) return null
  const down = (button: number) => !!pad.buttons[button]?.pressed
  const items = ITEM_BUTTONS.flatMap((button, slot) => {
    if (!down(button)) {
      held.delete(button)
      return []
    }
    if (held.has(button)) return []
    held.add(button)
    return [slot]
  })
  const stick = Math.abs(pad.axes[0] ?? 0) > DEAD_ZONE ? pad.axes[0] : 0
  const cross = Number(down(15)) - Number(down(14))
  return {
    steer: cross || stick,
    throttle: down(0) || down(7),
    brake: down(6),
    drift: down(5),
    rear: down(4),
    items,
  }
}
