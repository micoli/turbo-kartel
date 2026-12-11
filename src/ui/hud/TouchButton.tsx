interface Props {
  label: string
  icon: string
  onPress: (down: boolean) => void
}

export const TouchButton = ({ label, icon, onPress }: Props) => (
  <button
    aria-label={label}
    onPointerDown={(event) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      onPress(true)
    }}
    onPointerUp={() => onPress(false)}
    onPointerCancel={() => onPress(false)}
    onContextMenu={(event) => event.preventDefault()}
  >
    {icon}
  </button>
)
