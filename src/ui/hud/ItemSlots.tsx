import type { ItemKind } from '../../shared/race/types'
import { ItemSlot } from './ItemSlot'

interface Props {
  items: (ItemKind | null)[]
  onLaunch: (slot: number) => void
}

const COMMANDS = ['item1', 'item2', 'item3'] as const

export const ItemSlots = ({ items, onLaunch }: Props) => (
  <div className="item-slots">
    {items.map((item, slot) => (
      <ItemSlot key={slot} item={item} command={COMMANDS[slot]} onLaunch={() => onLaunch(slot)} />
    ))}
  </div>
)
