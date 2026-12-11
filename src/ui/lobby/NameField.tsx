import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { NAME_LENGTH } from '../../shared/core/config'

interface Props {
  name: string
  onRename: (name: string) => void
}

// The nickname is sent when the field is left or Enter is pressed, not on every key.
export const NameField = ({ name, onRename }: Props) => {
  const { t } = useI18n()
  const [draft, setDraft] = useState(name)

  useEffect(() => setDraft(name), [name])

  const commit = () => {
    const next = draft.trim()
    if (!next) return setDraft(name)
    if (next !== name) onRename(next)
  }

  return (
    <input
      type="text"
      className="name-field"
      aria-label={t.nickname}
      placeholder={t.nickname}
      value={draft}
      maxLength={NAME_LENGTH}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
    />
  )
}
