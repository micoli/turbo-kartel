import { useI18n } from '../../i18n/language'
import { KARTS, KART_STATS, type KartId, type KartStats } from '../../shared/core/roster'

const STATS: (keyof KartStats)[] = ['topSpeed', 'acceleration', 'turning', 'weight']

const share = (kart: KartId, stat: keyof KartStats) => {
  const values = KARTS.map((id) => KART_STATS[id][stat])
  const [low, high] = [Math.min(...values), Math.max(...values)]
  return 0.25 + (0.75 * (KART_STATS[kart][stat] - low)) / (high - low)
}

export const KartStatsView = ({ kart }: { kart: KartId }) => {
  const { t } = useI18n()

  return (
    <dl className="kart-stats">
      {STATS.map((stat) => (
        <div key={stat}>
          <dt>{t.stats[stat]}</dt>
          <dd>
            <meter min={0} max={1} value={share(kart, stat)} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
