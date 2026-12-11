import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { loadAssets } from '../../game/assets'
import { launchItem } from '../../game/input'
import { RaceRenderer } from '../../game/raceRenderer'
import type { Session } from '../../net/session'
import type { Snapshot } from '../../shared/race/types'
import { play, rev } from '../audio/sound'
import { isTouchDevice } from '../common/storage'
import { Countdown } from './Countdown'
import { Hud } from './Hud'
import { Results } from './Results'
import { TouchPad } from './TouchPad'
import { useRaceCues } from './useRaceCues'

interface Props {
  session: Session
  snapshot: Snapshot
  active: boolean
  autoAccelerate: boolean
}

export const RaceView = ({ session, snapshot, active, autoAccelerate }: Props) => {
  const { t } = useI18n()
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<RaceRenderer>(null)
  const settings = useRef({ active, autoAccelerate, snapshot })
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  settings.current = { active, autoAccelerate, snapshot }

  useEffect(() => {
    let disposed = false
    loadAssets().then(
      () => {
        if (disposed) return
        const created = new RaceRenderer(canvas.current!, {
          session,
          driving: () => settings.current.active,
          autoAccelerate: () => settings.current.autoAccelerate,
          launched: () => play('launch'),
          tick: (clock, speed) => {
            if (!settings.current.active) return
            if (settings.current.snapshot.phase === 'racing') rev(clock < 0 ? 0 : speed)
          },
        })
        created.update(settings.current.snapshot)
        renderer.current = created
        setState('ready')
      },
      () => setState('failed'),
    )
    return () => {
      disposed = true
      renderer.current?.dispose()
      renderer.current = null
    }
  }, [session])

  useEffect(() => renderer.current?.update(snapshot), [snapshot])
  useRaceCues(snapshot, active)

  return (
    <div className="race-view">
      <canvas ref={canvas} />
      {state !== 'ready' && <p className="message">{state === 'loading' ? t.loading : t.loadingFailed}</p>}
      {snapshot.phase === 'racing' && <Hud snapshot={snapshot} onLaunch={launchItem} />}
      {snapshot.phase === 'racing' && <Countdown time={snapshot.race?.time ?? 0} />}
      {snapshot.phase === 'racing' && active && isTouchDevice() && <TouchPad />}
      {snapshot.phase === 'results' && <Results session={session} snapshot={snapshot} />}
    </div>
  )
}
