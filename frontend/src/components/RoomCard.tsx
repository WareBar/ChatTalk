import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useConversation } from "@/hooks/useConversation";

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
    if (!user || isAlreadyParticipant) return; // prevent spamming since room card is rendered with map 
    try {
      await addParticipants({ conversationId: id, user_ids: [user.id] });
    } catch (err) {
      console.error(err);
    }
  };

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
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Users className="w-3.5 h-3.5" />
          <span>{participants.length} members</span>
        </div>

        {isAlreadyParticipant ? (
          <Link to="/chat">
            <Button size="sm" className="btn-gradient rounded-xl border-0 text-xs h-8 px-4">
              View
            </Button>
          </Link>
        ) : (
          <Button
            size="sm"
            className="btn-gradient rounded-xl border-0 text-xs h-8 px-4"
            onClick={handleJoin}
            disabled={isAddingParticipants}
          >
            {isAddingParticipants ? "Joining..." : "Join"}
          </Button>
        )}
      </div>
    </div>
  );
};

export default RoomCard;