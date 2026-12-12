import { useState } from 'react'
import { inviteUrl } from '../common/invite'

export const useInvite = (code: string) => {
  const [inviting, setInviting] = useState(false)
  const [copied, setCopied] = useState(false)

  const invite = () => {
    setInviting(true)
    setCopied(false)
    navigator.clipboard?.writeText(inviteUrl(code)).then(
      () => setCopied(true),
      () => setCopied(false),
    )
  }

  return { inviting, copied, invite, close: () => setInviting(false) }
}
