import { useI18n } from '../../i18n/language'
import { LAPS } from '../../shared/core/config'
import { lapOf } from '../../shared/race/progress'
import type { Snapshot } from '../../shared/race/types'
import { getTrack } from '../../shared/track/tracks'
import { formatTime } from './formatTime'
import { ItemSlots } from './ItemSlots'
import { Standings } from './Standings'
import { TrackMap } from './TrackMap'

interface Props {
  snapshot: Snapshot
  onLaunch: (slot: number) => void
}

export const Hud = ({ snapshot, onLaunch }: Props) => {
  const { t } = useI18n()
  const race = snapshot.race
  if (!race) return null
  const entry = race.entries.find(({ id }) => id === snapshot.selfId)
  const dots = race.entries.map(({ id, kart, rank }) => ({
    id,
    x: kart.x,
    z: kart.z,
    rank,
    color: snapshot.members.find((member) => member.id === id)?.look.color ?? '#fff',
    own: id === snapshot.selfId,
  }))
  const raided = race.raids.some((raid) => raid.targets.includes(snapshot.selfId))

  return (
    <div className="hud">
      {entry ? (
        <>
          <div className="position">
            <strong>{t.ordinal(entry.rank)}</strong>
            <span>
              {t.lap} {lapOf(entry, getTrack(race.track))}/{LAPS}
            </span>
            <span>{formatTime(entry.finishedAt ?? Math.max(0, race.time))}</span>
          </div>
          <ItemSlots items={entry.items} onLaunch={onLaunch} />
          {entry.finishedAt !== null && <p className="notice">{t.finished}</p>}
          {raided && <p className="notice alert">🚨 {t.raided}</p>}
        </>
      ) : (
        <p className="notice">{t.spectating}</p>
      )}
      <Standings snapshot={snapshot} />
      <TrackMap track={race.track} dots={dots} />
    </div>
  )
}
