import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { VoiceChat } from '../audio/voiceChat'
import { inviteUrl } from '../common/invite'
import { KeybindingsDialog } from '../keys/KeybindingsDialog'
import type { VoiceChatState } from '../voice/useVoiceChat'
import { VoiceModeSwitch } from '../voice/VoiceModeSwitch'
import { VoiceToggle } from '../voice/VoiceToggle'
import { VoiceVolume } from '../voice/VoiceVolume'
import { AutoAccelerateToggle } from './AutoAccelerateToggle'
import { InviteButton } from './InviteButton'
import { InviteDialog } from './InviteDialog'
import { LanguageSwitch } from './LanguageSwitch'
import { MuteButton } from './MuteButton'
import { RejoinDialog } from './RejoinDialog'

interface Props {
  code: string
  rejoin?: string
  voice?: VoiceChat
  voiceChat: VoiceChatState
  shareable?: boolean
  autoAccelerate: boolean
  onToggleAutoAccelerate: () => void
  onQuit?: () => void
}

export const TopMenu = ({ code, rejoin, voice, voiceChat, shareable, autoAccelerate, onToggleAutoAccelerate, onQuit }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [binding, setBinding] = useState(false)
  const [rejoining, setRejoining] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return
      if (event instanceof PointerEvent && root.current?.contains(event.target as Node)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const invite = () => {
    setOpen(false)
    setInviting(true)
    setCopied(false)
    navigator.clipboard?.writeText(inviteUrl(code)).then(
      () => setCopied(true),
      () => setCopied(false),
    )
  }

  const show = (dialog: (open: boolean) => void) => () => {
    setOpen(false)
    dialog(true)
  }

  return (
    <div className="top-menu" ref={root}>
      <button className="burger" aria-expanded={open} aria-label={t.menu} title={t.menu} onClick={() => setOpen(!open)}>
        ☰
      </button>
      {open && (
        <div className="menu-panel">
          {shareable && <InviteButton code={code} onInvite={invite} />}
          <MuteButton />
          <AutoAccelerateToggle enabled={autoAccelerate} onToggle={onToggleAutoAccelerate} />
          {voice && <VoiceToggle enabled={voiceChat.enabled} onToggle={voiceChat.toggle} />}
          {voice && voiceChat.enabled && <VoiceModeSwitch mode={voiceChat.mode} onToggle={voiceChat.toggleMode} />}
          {voice && voiceChat.enabled && <VoiceVolume voice={voice} />}
          {rejoin && <button onClick={show(setRejoining)}>🔑 {t.rejoinLink}</button>}
          <button onClick={show(setBinding)}>⌨️ {t.keybindings}</button>
          <LanguageSwitch />
          {onQuit && (
            <>
              <hr />
              <button onClick={onQuit}>{t.quit}</button>
            </>
          )}
        </div>
      )}
      {rejoining && rejoin && <RejoinDialog url={rejoin} onClose={() => setRejoining(false)} />}
      {binding && <KeybindingsDialog onClose={() => setBinding(false)} />}
      {inviting && <InviteDialog code={code} copied={copied} onClose={() => setInviting(false)} />}
    </div>
  )
}
