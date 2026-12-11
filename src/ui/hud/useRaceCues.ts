import { useEffect, useRef } from 'react'
import { lapOf } from '../../shared/race/progress'
import type { Snapshot } from '../../shared/race/types'
import { getTrack } from '../../shared/track/tracks'
import { play, startMusic, stopRaceSounds } from '../audio/sound'

// Plays a sound when something changes between two snapshots.
export const useRaceCues = (snapshot: Snapshot, active: boolean) => {
  const previous = useRef({ second: 0, items: 0, spin: false, lap: 1 })
  const racing = snapshot.phase === 'racing'

  useEffect(() => {
    if (!active || !racing) return
    startMusic()
    return stopRaceSounds
  }, [active, racing])

  useEffect(() => {
    const race = snapshot.race
    if (!active || !race) return
    const entry = race.entries.find(({ id }) => id === snapshot.selfId)
    const next = {
      second: race.time < 0 ? Math.ceil(-race.time) : 0,
      items: entry?.items.filter(Boolean).length ?? 0,
      spin: (entry?.kart.spin ?? 0) > 0,
      lap: entry ? lapOf(entry, getTrack(race.track)) : 1,
    }
    const last = previous.current
    previous.current = next
    if (!racing) return
    if (next.second !== last.second && next.second <= 3) play(next.second ? 'beep' : 'go')
    if (next.items > last.items) play('pickup')
    if (next.spin && !last.spin) play('hit')
    if (next.lap > last.lap) play('lap')
  }, [snapshot, active, racing])

  const rank = snapshot.race?.entries.find(({ id }) => id === snapshot.selfId)?.rank
  useEffect(() => {
    if (!active || snapshot.phase !== 'results' || !rank) return
    play(rank <= 3 ? 'win' : 'defeat')
  }, [snapshot.phase === 'results'])
}
