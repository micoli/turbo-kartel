import type { KeyboardEvent } from 'react'
import { useI18n } from '../../i18n/language'

export const LOBBY_TABS = ['players', 'track', 'driver', 'settings'] as const
export type LobbyTab = (typeof LOBBY_TABS)[number]

interface Props {
  tab: LobbyTab
  onChange: (tab: LobbyTab) => void
}

export const LobbyTabs = ({ tab, onChange }: Props) => {
  const { t } = useI18n()

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    const next = LOBBY_TABS[(LOBBY_TABS.indexOf(tab) + step + LOBBY_TABS.length) % LOBBY_TABS.length]
    onChange(next)
    document.getElementById(`lobby-tab-${next}`)?.focus()
  }

  return (
    <div className="tabs" role="tablist" onKeyDown={move}>
      {LOBBY_TABS.map((id) => (
        <button
          key={id}
          id={`lobby-tab-${id}`}
          role="tab"
          type="button"
          aria-selected={tab === id}
          aria-controls={`lobby-panel-${id}`}
          tabIndex={tab === id ? 0 : -1}
          onClick={() => onChange(id)}
        >
          {t.lobbyTabs[id]}
        </button>
      ))}
    </div>
  )
}
