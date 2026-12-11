import { useMemo } from 'react'
import type { TrackId } from '../../shared/track/track'
import { getTrack } from '../../shared/track/tracks'

interface Props {
  track: TrackId
  dots?: { id: string; x: number; z: number; color: string; own: boolean }[]
}

const MARGIN = 12

// Seen from above, mirrored on x so that left and right match what the driver sees.
export const TrackMap = ({ track, dots = [] }: Props) => {
  const { path, box } = useMemo(() => {
    const { samples } = getTrack(track)
    const xs = samples.map((sample) => -sample.x)
    const zs = samples.map((sample) => -sample.z)
    const [left, top] = [Math.min(...xs) - MARGIN, Math.min(...zs) - MARGIN]
    return {
      path: `${samples.map((sample, i) => `${i ? 'L' : 'M'}${(-sample.x).toFixed(1)} ${(-sample.z).toFixed(1)}`).join('')}Z`,
      box: `${left} ${top} ${Math.max(...xs) + MARGIN - left} ${Math.max(...zs) + MARGIN - top}`,
    }
  }, [track])

  return (
    <svg className="track-map" viewBox={box} aria-hidden="true">
      <path d={path} />
      {dots.map(({ id, x, z, color, own }) => (
        <circle key={id} cx={-x} cy={-z} r={own ? 9 : 6} fill={color} className={own ? 'own' : undefined} />
      ))}
    </svg>
  )
}
