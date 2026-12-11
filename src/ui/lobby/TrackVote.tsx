import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/race/types'
import { TRACK_IDS } from '../../shared/track/tracks'
import type { TrackId } from '../../shared/track/track'
import { TrackMap } from '../hud/TrackMap'

interface Props {
  snapshot: Snapshot
  onVote: (track: TrackId) => void
}

export const TrackVote = ({ snapshot, onVote }: Props) => {
  const { t } = useI18n()
  const own = snapshot.members.find((member) => member.id === snapshot.selfId)?.vote

  return (
    <fieldset className="track-vote">
      <legend>{snapshot.settings.mode === 'grandprix' ? t.firstTrack : t.voteTrack}</legend>
      {TRACK_IDS.map((track) => {
        const votes = snapshot.members.filter((member) => member.vote === track).length
        return (
          <button key={track} type="button" aria-pressed={own === track} onClick={() => onVote(track)}>
            <TrackMap track={track} />
            <span>{t.tracks[track]}</span>
            {votes > 0 && <b>{votes}</b>}
          </button>
        )
      })}
    </fieldset>
  )
}
