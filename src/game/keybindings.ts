export const COMMANDS = ['up', 'down', 'left', 'right', 'drift', 'item1', 'item2', 'item3', 'rear', 'mic'] as const

export type Command = (typeof COMMANDS)[number]

export const SLOTS = 2

// Each command takes up to two physical key codes; an empty slot is ''.
export type Bindings = Record<Command, string[]>

export const DEFAULT_BINDINGS: Bindings = {
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  drift: ['Space', 'ShiftLeft'],
  item1: ['Digit1', 'Numpad1'],
  item2: ['Digit2', 'Numpad2'],
  item3: ['Digit3', 'Numpad3'],
  rear: ['KeyC', ''],
  mic: ['KeyM', ''],
}

// Escape always closes windows and menus, so it cannot be bound.
export const RESERVED_KEYS = ['Escape']

const slotsOf = (value: unknown, fallback: string[]): string[] => {
  if (!Array.isArray(value)) return fallback
  const codes = value.map((code) => (typeof code === 'string' && !RESERVED_KEYS.includes(code) ? code : ''))
  return Array.from({ length: SLOTS }, (_, slot) => codes[slot] ?? '')
}

// Anything unreadable falls back to the defaults, command by command.
export const parseBindings = (json: string | null): Bindings => {
  let saved: Partial<Record<Command, unknown>> = {}
  try {
    const parsed = json ? JSON.parse(json) : {}
    if (parsed && typeof parsed === 'object') saved = parsed
  } catch {
    saved = {}
  }
  return Object.fromEntries(COMMANDS.map((command) => [command, slotsOf(saved[command], DEFAULT_BINDINGS[command])])) as Bindings
}

// A key does one thing only: binding it takes it away from any other slot.
export const bind = (bindings: Bindings, command: Command, slot: number, code: string): Bindings => {
  if (RESERVED_KEYS.includes(code)) return bindings
  const cleared = Object.fromEntries(
    COMMANDS.map((other) => [other, bindings[other].map((bound) => (code && bound === code ? '' : bound))]),
  ) as Bindings
  cleared[command] = cleared[command].map((bound, index) => (index === slot ? code : bound))
  return cleared
}

export const commandOf = (bindings: Bindings, code: string): Command | undefined => {
  if (!code) return undefined
  return COMMANDS.find((command) => bindings[command].includes(code))
}

const SYMBOLS: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  ShiftLeft: '⇧',
  ShiftRight: '⇧ →',
}

// The layout map turns a physical code into the character printed on the user's own keyboard.
export const keyLabel = (code: string, layout?: ReadonlyMap<string, string>): string => {
  // The number row prints symbols on some layouts: its digits are clearer.
  const printed = code.startsWith('Digit') ? undefined : layout?.get(code)
  if (printed) return printed.toUpperCase()
  if (SYMBOLS[code]) return SYMBOLS[code]
  return code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')
}
