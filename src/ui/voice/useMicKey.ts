import { useEffect } from 'react'
import { getBindings } from '../../game/bindingStore'
import { commandOf } from '../../game/keybindings'
import type { VoiceChatState } from './useVoiceChat'

// The mic key mutes and unmutes, or is held down in push to talk mode.
export const useMicKey = ({ enabled, mode, toggleMic, push }: VoiceChatState, active: boolean) => {
  useEffect(() => {
    if (!enabled || !active) return
    const isMic = (event: KeyboardEvent) =>
      !(event.target instanceof HTMLInputElement && event.target.type === 'text') && commandOf(getBindings(), event.code) === 'mic'
    const down = (event: KeyboardEvent) => {
      if (event.repeat || !isMic(event)) return
      if (mode === 'push') return push(true)
      toggleMic()
    }
    const up = (event: KeyboardEvent) => {
      if (mode === 'push' && isMic(event)) push(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [enabled, active, mode, toggleMic, push])
}
