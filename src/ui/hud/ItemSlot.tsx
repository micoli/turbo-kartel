import { useI18n } from '../../i18n/language'
import type { Command } from '../../game/keybindings'
import type { ItemKind } from '../../shared/race/types'
import { CommandKey } from '../keys/CommandKey'

const ICONS: Record<ItemKind, string> = { nitro: '🚀', fish: '🐟', banana: '🍌', vest: '🦺', raid: '🚨' }

interface Props {
  item: ItemKind | null
  command: Command
  onLaunch: () => void
}

export const ItemSlot = ({ item, command, onLaunch }: Props) => {
  const { t } = useI18n()

  return (
    <button
      className={item ? 'item-slot full' : 'item-slot'}
      aria-label={item ? t.items[item] : t.emptySlot}
      title={item ? t.items[item] : t.emptySlot}
      onPointerDown={(event) => {
        event.preventDefault()
        onLaunch()
      }}
    >
      <span>{item ? ICONS[item] : ''}</span>
      <CommandKey command={command} />
    </button>
  )
}
