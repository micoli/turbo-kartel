import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GameSession } from './gameSession'
import { HOST_GRACE_MS } from './guestSession'
import { LocalHub } from './localHub'
import type { SessionState } from './session'

const ticks = vi.hoisted(() => new Set<() => void>())

vi.mock('@micoli/p2p-game/ticker', () => ({
  startTicker: (_: number, onTick: () => void) => {
    ticks.add(onTick)
    return () => ticks.delete(onTick)
  },
}))

// A bit over one tick of the host, so the send rate lets an update through at each one.
const TICK_MS = 34

const flush = async () => {
  for (let i = 0; i < 4; i++) {
    await vi.advanceTimersByTimeAsync(TICK_MS)
    ticks.forEach((tick) => tick())
  }
  await vi.advanceTimersByTimeAsync(1)
}

const watch = (session: GameSession) => {
  const state: { current: SessionState } = { current: { snapshot: null, error: null } }
  session.subscribe((next) => (state.current = next))
  return state
}

const twoPlayers = async () => {
  const hub = new LocalHub()
  const host = GameSession.host(hub.connect('h'), { name: 'Host', token: 'th' })
  const hostState = watch(host)
  const guest = GameSession.join(hub.connect('g'), { name: 'Guest', token: 'tg' })
  const guestState = watch(guest)
  await flush()
  return { hub, host, hostState, guest, guestState }
}

describe('sessions', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    ticks.clear()
    vi.useRealTimers()
  })

  it('seats a guest in the lobby', async () => {
    const { guestState } = await twoPlayers()
    expect(guestState.current.snapshot?.members.map((member) => member.name)).toEqual(['Host', 'Guest'])
  })

  it('shows a new nickname to everyone, and keeps it when the guest comes back', async () => {
    const { hub, guest, hostState } = await twoPlayers()
    guest.act({ kind: 'rename', name: 'Capo' })
    await flush()
    expect(hostState.current.snapshot?.members.map((member) => member.name)).toEqual(['Host', 'Capo'])
    hub.disconnect('g')
    await flush()
    hub.reconnect('g')
    await flush()
    expect(hostState.current.snapshot?.members.map((member) => member.name)).toEqual(['Host', 'Capo'])
  })

  it('starts the race for everyone', async () => {
    const { host, guestState } = await twoPlayers()
    host.controls!.start()
    await flush()
    expect(guestState.current.snapshot?.phase).toBe('racing')
    expect(guestState.current.snapshot?.race?.entries).toHaveLength(8)
  })

  it('hands the game over to the successor when the host disappears', async () => {
    const { hub, guest, guestState } = await twoPlayers()
    // The replica is compressed asynchronously, outside the fake timers.
    vi.useRealTimers()
    await new Promise((resolve) => setTimeout(resolve, 20))
    vi.useFakeTimers()
    await flush()
    hub.disconnect('h')
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS + 10)
    await flush()
    expect(guest.hosting).toBe(true)
    expect(guestState.current.snapshot?.hostId).toBe(guestState.current.snapshot?.selfId)
  })
})
