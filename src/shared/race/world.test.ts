import { describe, expect, it } from 'vitest'
import { COUNTDOWN_SECONDS, MAX_RACERS, NAME_LENGTH } from '../core/config'
import { getTrack } from '../track/tracks'
import { World } from './world'

const lobby = () => {
  const world = new World(() => 0.5)
  world.add('a', 'Ana')
  world.host = 'a'
  return world
}

const racing = (world = lobby()) => {
  world.start('docks')
  world.step(COUNTDOWN_SECONDS + 0.01)
  return world
}

const raceOf = (world: World) => world.snapshotFor('a').race!

describe('world', () => {
  it('fills the grid with bots', () => {
    expect(raceOf(racing()).entries).toHaveLength(MAX_RACERS)
  })

  it('can race without bots', () => {
    const world = lobby()
    world.configure({ fillBots: false })
    expect(raceOf(racing(world)).entries).toHaveLength(1)
  })

  it('ignores positions sent during the countdown', () => {
    const world = lobby()
    world.start('docks')
    const entry = raceOf(world).entries.find(({ id }) => id === 'a')!
    world.report('a', raceOf(world).id, { ...entry.kart, x: 999 })
    expect(raceOf(world).entries.find(({ id }) => id === 'a')!.kart.x).not.toBe(999)
  })

  it('gives an item to whoever drives through a box, up to three', () => {
    const world = lobby()
    world.configure({ fillBots: false })
    racing(world)
    const race = raceOf(world)
    const boxes = getTrack('docks').boxes
    for (const box of [boxes[0], boxes[1], boxes[2], boxes[3]]) {
      const [entry] = raceOf(world).entries
      world.report('a', race.id, { ...entry.kart, x: box.x, y: box.y, z: box.z })
      world.step(0.01)
    }
    expect(raceOf(world).entries[0].items.filter(Boolean)).toHaveLength(3)
  })

  it('empties only the slot that was used', () => {
    const world = lobby()
    world.configure({ fillBots: false })
    racing(world)
    raceOf(world).entries[0].items = ['banana', 'nitro', 'vest']
    world.act('a', { kind: 'use', slot: 1 })
    expect(raceOf(world).entries[0].items).toEqual(['banana', null, 'vest'])
  })

  it('adds up points over a grand prix of four races', () => {
    const world = lobby()
    world.configure({ mode: 'grandprix', fillBots: false })
    world.start('docks')
    const tracks = new Set<string>()
    for (let round = 0; round < 4; round++) {
      const race = raceOf(world)
      tracks.add(race.track)
      race.entries[0].finishedAt = 1
      world.step(COUNTDOWN_SECONDS + 1)
      expect(world.snapshotFor('a').phase).toBe('results')
      expect(world.snapshotFor('a').members[0].points).toBe(15 * (round + 1))
      world.next()
    }
    expect(tracks.size).toBe(4)
    expect(world.snapshotFor('a').phase).toBe('lobby')
  })

  it('renames a player in the lobby only', () => {
    const world = lobby()
    world.act('a', { kind: 'rename', name: '  Capo  ' })
    expect(world.nameOf('a')).toBe('Capo')
    world.act('a', { kind: 'rename', name: '   ' })
    expect(world.nameOf('a')).toBe('Capo')
    world.act('a', { kind: 'rename', name: 'x'.repeat(40) })
    expect(world.nameOf('a')).toHaveLength(NAME_LENGTH)
    racing(world)
    world.act('a', { kind: 'rename', name: 'Late' })
    expect(world.nameOf('a')).not.toBe('Late')
  })

  it('survives a copy to a successor', () => {
    const world = racing()
    world.add('b', 'Ben')
    const copy = World.restore(world.save())
    copy.host = 'a'
    expect(copy.successor()).toBe('b')
    expect(copy.snapshotFor('a').race).toEqual(world.snapshotFor('a').race)
  })
})
