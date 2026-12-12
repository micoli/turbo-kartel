import { resetBindings } from '../../game/bindingStore'
import { useI18n } from '../../i18n/language'
import type { VoiceChat } from '../audio/voiceChat'
import { BindingsTable } from '../keys/BindingsTable'
import { useKeyCapture } from '../keys/useKeyCapture'
import { AutoAccelerateToggle } from '../menu/AutoAccelerateToggle'
import { LanguageSwitch } from '../menu/LanguageSwitch'
import { MuteButton } from '../menu/MuteButton'
import { NetDebugToggle } from '../menu/NetDebugToggle'
import type { VoiceChatState } from '../voice/useVoiceChat'
import { VoiceModeSwitch } from '../voice/VoiceModeSwitch'
import { VoiceToggle } from '../voice/VoiceToggle'
import { VoiceVolume } from '../voice/VoiceVolume'

interface Props {
  voice?: VoiceChat
  voiceChat: VoiceChatState
  autoAccelerate: boolean
  onToggleAutoAccelerate: () => void
}

export const PreferencesTab = ({ voice, voiceChat, autoAccelerate, onToggleAutoAccelerate }: Props) => {
  const { t } = useI18n()
  const { bindings, target, listen } = useKeyCapture()

  return (
    <>
      <section>
        <h4>{t.general}</h4>
        <div className="row">
          <span>{t.language}</span>
          <LanguageSwitch />
        </div>
        <div className="row">
          <span>{t.sound}</span>
          <MuteButton />
        </div>
        <AutoAccelerateToggle enabled={autoAccelerate} onToggle={onToggleAutoAccelerate} />
        <NetDebugToggle />
      </section>
      {voice && (
        <section>
          <h4>{t.voiceChat}</h4>
          <VoiceToggle enabled={voiceChat.enabled} onToggle={voiceChat.toggle} />
          {voiceChat.enabled && (
            <>
              <VoiceModeSwitch mode={voiceChat.mode} onToggle={voiceChat.toggleMode} />
              <VoiceVolume voice={voice} />
            </>
          )}
        </section>
      )}
      <section>
        <h4>{t.keybindings}</h4>
        <p className="setting-note">{t.keybindingsHint}</p>
        <BindingsTable bindings={bindings} target={target} onListen={listen} />
        <button className="reset-keys" onClick={resetBindings}>
          {t.resetKeys}
        </button>
      </section>
    </>
  )
}
