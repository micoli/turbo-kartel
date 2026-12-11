import { useEffect, useState, type PointerEvent } from 'react'
import { setTouch } from '../../game/input'

const DEAD_ZONE = 0.18
const PEDAL_ZONE = 0.3
const REST = { x: 0, y: 0 }

// Left and right steer, more or less hard; up accelerates, down brakes.
export const TouchStick = () => {
  const [knob, setKnob] = useState(REST)

  useEffect(() => () => setTouch({ steer: 0, throttle: false, brake: false }), [])

  const push = ({ currentTarget, clientX, clientY, buttons }: PointerEvent<HTMLDivElement>) => {
    if (!buttons) return
    const { left, top, width, height } = currentTarget.getBoundingClientRect()
    const x = ((clientX - left) / width) * 2 - 1
    const y = ((clientY - top) / height) * 2 - 1
    const length = Math.max(1, Math.hypot(x, y))
    setKnob({ x: x / length, y: y / length })
    const steer = Math.abs(x) < DEAD_ZONE ? 0 : Math.max(-1, Math.min(1, x / length / 0.8))
    setTouch({ steer, throttle: y < -PEDAL_ZONE, brake: y > PEDAL_ZONE })
  }

  const release = () => {
    setKnob(REST)
    setTouch({ steer: 0, throttle: false, brake: false })
  }

  return (
    <div
      className="touch-stick"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        push(event)
      }}
      onPointerMove={push}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span className="up">▲</span>
      <span className="down">▼</span>
      <span className="left">◀</span>
      <span className="right">▶</span>
      <i style={{ left: `${50 + knob.x * 32}%`, top: `${50 + knob.y * 32}%` }} />
    </div>
  )
}
