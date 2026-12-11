import { useMemo } from 'react'
import type { TrackId } from '../../shared/track/track'
import { getTrack } from '../../shared/track/tracks'

export interface MapDot {
  id: string
  x: number
  z: number
  color: string
  rank: number
  own: boolean
}

interface Props {
  track: TrackId
  dots?: MapDot[]
}

const MARGIN = 28

// Seen from above, mirrored on x so that left and right match what the driver sees.
export const TrackMap = ({ track, dots = [] }: Props) => {
  const { path, box, line } = useMemo(() => {
    const { samples, def } = getTrack(track)
    const xs = samples.map((sample) => -sample.x)
    const zs = samples.map((sample) => -sample.z)
    const [left, top] = [Math.min(...xs) - MARGIN, Math.min(...zs) - MARGIN]
    const start = samples[0]
    const reach = def.width * 0.7
    return {
      path: `${samples.map((sample, i) => `${i ? 'L' : 'M'}${(-sample.x).toFixed(1)} ${(-sample.z).toFixed(1)}`).join('')}Z`,
      box: `${left} ${top} ${Math.max(...xs) + MARGIN - left} ${Math.max(...zs) + MARGIN - top}`,
      line: { x1: -start.x - start.dz * reach, y1: -start.z + start.dx * reach, x2: -start.x + start.dz * reach, y2: -start.z - start.dx * reach },
    }
  }, [track])
  // The own dot is drawn last, over the others.
  const ordered = [...dots].sort((a, b) => Number(a.own) - Number(b.own) || b.rank - a.rank)

  return (
    <svg className="track-map" viewBox={box} aria-hidden="true">
      <path className="road-outline" d={path} />
      <path className="road" d={path} />
      <line className="start" {...line} />
      {ordered.map(({ id, x, z, color, rank, own }) => (
        <g key={id} transform={`translate(${-x} ${-z})`} className={own ? 'dot own' : 'dot'}>
          <circle r={own ? 13 : 10} fill={color} />
          <text y="0.35em">{rank}</text>
        </g>
      ))}
    </svg>
  )
}
