import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useConversation } from "@/hooks/useConversation";
import { Image } from "./ui/image";
import { Users } from "lucide-react";
import { toast } from "sonner";



interface RoomCardProps {
  id: number;
  name: string;
  description: string;
  participants: any[];
  category: { name: string };
}

const RoomCard = ({ id, name, description, participants, category }: RoomCardProps) => {
  const { user } = useAuth();
  const { addParticipants, isAddingParticipants } = useConversation();


  const isAlreadyParticipant = participants.some(parti => parti.id === user?.id);

  const handleJoin = async () => {
    // if (!user || isAlreadyParticipant) return; // prevent spamming since room card is rendered with map 
    if (!user) return toast.error('Please login first to join a room/conversation')
    if (isAlreadyParticipant) return toast.error("You are already a member of this room/conversation")
    try {
      await addParticipants({ conversationId: id, user_ids: [user.id] });
    } catch (err) {
      console.error(err);
    }
  };

  if (isAlreadyParticipant) return;

  return (
    <div className="glass-card hover-lift p-5 space-y-3">
      <div className="flex items-start justify-between">
        <h3 className="font-semibold text-foreground">{name}</h3>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
          {category?.name}
        </span>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
      <div className="flex items-center justify-between pt-1">
        <AvatarStacking participants={participants}/>
          <Button
            size="sm"
            className="btn-gradient rounded-xl border-0 text-xs h-8 px-4"
            onClick={handleJoin}
            disabled={isAddingParticipants}
          >
            {isAddingParticipants ? "Joining..." : "Join"}
          </Button>
      </div>
    </div>
  );
};





const AvatarStacking = ({ participants }) => {
  if (participants.length < 1){
    return (
      <p className="flex items-center gap-1 text-muted-foreground">
        <span>0</span>
        <span>
          <Users className="w-3.5 h-3.5"/>
        </span>
      </p>
    )
  };

  const maxVisible = 5;
  const overflow = participants.length - maxVisible;
  const visible = participants.slice(0, maxVisible);

  return (
    <div className="flex items-center">
      {visible.map((participant, index) => (
        <div
          key={index}
          style={{ zIndex: maxVisible - index }}
          className="-ml-2 first:ml-0 h-6 w-6 rounded-full overflow-hidden border-2 border-white transition-transform hover:scale-110 hover:z-50"
        >
          <Image
            className="h-full w-full object-cover"
            src={participant.avatar}
            alt={participant.username}
          />
        </div>
      ))}

      {overflow > 0 && (
        <div
          style={{ zIndex: 0 }}
          className="-ml-2 h-6 w-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center"
        >
          <span className="text-[10px] font-medium text-gray-600">
            +{overflow}
          </span>
        </div>
      )}
    </div>
  );
};


export default RoomCard;


