import { useEffect, useState } from 'react'
import { GameSession } from '../../net/gameSession'
import { LocalHub } from '../../net/localHub'
import { randomLook } from '../../shared/core/roster'
import { loadLook } from '../common/storage'
import { GameScreen } from '../screens/GameScreen'

const createSessions = (count: number) => {
  const hub = new LocalHub()
  return Array.from({ length: count }, (_, i) => {
    const arrival = { name: `P${i + 1}`, token: `debug-${i}`, look: i ? randomLook() : loadLook() }
    return i ? GameSession.join(hub.connect(`peer-${i}`), arrival) : GameSession.host(hub.connect('peer-0'), arrival)
  })
}

// Several players side by side without a network; the keyboard drives the one last clicked.
export const DebugGrid = ({ count }: { count: number }) => {
  const [sessions, setSessions] = useState<GameSession[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const created = createSessions(count)
    setSessions(created)
    return () => created.forEach((session) => void session.leave())
  }, [count])

  return (
    <main className={`debug-grid players-${count}`}>
      {sessions.map((session, i) => (
        <section key={i} className={count > 1 && i === active ? 'active' : undefined} onPointerDown={() => setActive(i)}>
          <GameScreen session={session} code="DEBUG0" active={i === active} />
        </section>
      ))}
    </main>
  )
}
