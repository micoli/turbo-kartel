import type { Snapshot } from '../../shared/race/types'

export const Standings = ({ snapshot }: { snapshot: Snapshot }) => (
  <ol className="standings">
    {[...(snapshot.race?.entries ?? [])]
      .sort((a, b) => a.rank - b.rank)
      .map(({ id }) => {
        const member = snapshot.members.find((candidate) => candidate.id === id)
        return (
          <li key={id} className={id === snapshot.selfId ? 'own' : undefined}>
            <i style={{ background: member?.look.color }} />
            {member?.name}
          </li>
        )
      })}
  </ol>
)
