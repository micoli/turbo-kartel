import { describe, expect, it } from 'vitest'
import { bind, commandOf, DEFAULT_BINDINGS, keyLabel, parseBindings } from './keybindings'

describe('key bindings', () => {
  it('has one launch key per item slot', () => {
    expect(['Digit1', 'Digit2', 'Digit3'].map((code) => commandOf(DEFAULT_BINDINGS, code))).toEqual(['item1', 'item2', 'item3'])
  })

  it('takes a key away from the command that had it', () => {
    const bindings = bind(DEFAULT_BINDINGS, 'item1', 0, 'Space')
    expect(commandOf(bindings, 'Space')).toBe('item1')
    expect(bindings.drift).toEqual(['', 'ShiftLeft'])
  })

  it('refuses to bind Escape', () => {
    expect(bind(DEFAULT_BINDINGS, 'drift', 0, 'Escape')).toBe(DEFAULT_BINDINGS)
  })

  it('falls back to the defaults on unreadable settings', () => {
    expect(parseBindings('{oops')).toEqual(DEFAULT_BINDINGS)
  })

  it('shows digits whatever the layout prints on them', () => {
    expect(keyLabel('Digit1', new Map([['Digit1', '&']]))).toBe('1')
    expect(keyLabel('KeyW', new Map([['KeyW', 'z']]))).toBe('Z')
  })
})
