import { useEffect, useRef } from 'react'
import { PreviewStage } from '../../game/previewStage'
import type { Look } from '../../shared/core/roster'

export const KartPreview = ({ look }: { look: Look }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<PreviewStage>(null)
  const { driver, kart, color } = look

  useEffect(() => {
    const created = new PreviewStage(canvas.current!)
    stage.current = created
    return () => created.dispose()
  }, [])

  useEffect(() => stage.current?.show({ driver, kart, color }), [driver, kart, color])

  return <canvas ref={canvas} className="kart-preview" />
}
