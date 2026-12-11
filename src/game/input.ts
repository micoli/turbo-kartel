import type { Controls } from '../shared/drive/kart'
import { getBindings } from './bindingStore'
import { readGamepad } from './gamepad'
import type { Command } from './keybindings'
import { commandOf } from './keybindings'

export interface Input {
  controls: Controls
  rear: boolean
  // Item slots whose launch was asked since the last read.
  items: number[]
}

const ITEM_COMMANDS: (Command | undefined)[] = ['item1', 'item2', 'item3']

const pressed = new Set<string>()
const launches: number[] = []
const touch = { steer: 0, brake: false, drift: false, throttle: false }

const isTextField = (target: EventTarget | null) => target instanceof HTMLInputElement && target.type === 'text'

window.addEventListener('keydown', (event) => {
  if (!event.code || isTextField(event.target) || document.querySelector('dialog[open]')) return
  const command = commandOf(getBindings(), event.code)
  if (!command) return
  // Keeps arrows and space from scrolling the page or pressing a focused button.
  if (command !== 'mic') event.preventDefault()
  pressed.add(event.code)
  const slot = ITEM_COMMANDS.indexOf(command)
  if (slot >= 0 && !event.repeat) launches.push(slot)
})
window.addEventListener('keyup', (event) => pressed.delete(event.code))
window.addEventListener('blur', () => pressed.clear())

export const setTouch = (changes: Partial<typeof touch>) => void Object.assign(touch, changes)

export const launchItem = (slot: number) => void launches.push(slot)

const isDown = (command: Command) => getBindings()[command].some((code) => pressed.has(code))

export const readInput = (autoAccelerate: boolean): Input => {
  const pad = readGamepad()
  const keys = Number(isDown('right')) - Number(isDown('left'))
  const brake = isDown('down') || touch.brake || !!pad?.brake
  return {
    controls: {
      throttle: !brake && (autoAccelerate || isDown('up') || touch.throttle || !!pad?.throttle),
      brake,
      steer: keys || touch.steer || pad?.steer || 0,
      drift: isDown('drift') || touch.drift || !!pad?.drift,
    },
    rear: isDown('rear') || !!pad?.rear,
    items: [...launches.splice(0), ...(pad?.items ?? [])],
  }
}

// Forgets launches asked while no race was on screen.
export const clearInput = () => void launches.splice(0)
