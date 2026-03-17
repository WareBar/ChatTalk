import { useUserPresence } from "@/hooks/usePresence"
import { relativeTime } from "@/utils/time_utils"
import { type UserProps } from "@/types/models"

interface MemberItemProps {
  participant:UserProps
}


export function MemberItem({ participant }:MemberItemProps) {
  const { data: presence } = useUserPresence(participant.id)
  const isOnline =
    presence?.is_online ?? participant.is_online

  const lastSeen =
    presence?.last_seen ?? participant.last_seen

  return (
    <div className="flex items-center gap-2.5">
      <div className="relative">
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold text-secondary-foreground">
          {participant.first_name[0]}
        </div>

        <span
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-card ${
            isOnline ? "bg-green-500" : "bg-muted-foreground/30"
          }`}
        />
      </div>

      <div>
        <p className="text-sm text-foreground">
          {participant.first_name} {participant.last_name}
        </p>
        <p className="text-xs text-muted-foreground capitalize">
          {isOnline
            ? "Online"
            : lastSeen
            ? `Last seen ${relativeTime(lastSeen)}`
            : "Offline"}
        </p>
      </div>
    </div>
  )
}
