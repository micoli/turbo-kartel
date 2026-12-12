import { InviteButton } from '../menu/InviteButton'
import { InviteDialog } from '../menu/InviteDialog'
import { useInvite } from '../menu/useInvite'

export const LobbyInvite = ({ code }: { code: string }) => {
  const { inviting, copied, invite, close } = useInvite(code)

  return (
    <div className="lobby-invite">
      <InviteButton code={code} onInvite={invite} />
      {inviting && <InviteDialog code={code} copied={copied} onClose={close} />}
    </div>
  )
}
