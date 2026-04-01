import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Reply } from "lucide-react";
import { relativeTime } from "@/utils/time_utils";
import { type ChatMessage } from "@/types/models";
import { type UserProps } from "@/types/models";
import { parseMessage } from "@/utils/media";

interface MessageItemProps {
  msg:ChatMessage,
  user: UserProps,
  setSelectedMessageToReplyTo:(arg0:ChatMessage)=>void
}



export function MessageItem({ msg, user, setSelectedMessageToReplyTo }:MessageItemProps) {
  const isOwnMessage = msg.sender.id === user?.id;

  return (
    <div
      key={msg.id}
      className={`flex items-start gap-1 ${
        isOwnMessage ? "self-end flex-row-reverse" : "flex-row"
      }`}
    >
      <Avatar className="text-xs font-semibold text-secondary-foreground">
        <AvatarImage className="object-cover" src={msg.sender.avatar} />
        <AvatarFallback className="bg-primary/10">
          {msg.sender.first_name[0]}
        </AvatarFallback>
      </Avatar>

      <div className={`cursor-pointer flex flex-col max-w-[70%] w-fit ${isOwnMessage? "items-end":"items-start"}`}>
        {msg.reply_to && (
          <div className="w-fit max-w-2xl translate-y-3">
            <p className="flex flex-row gap-1 text-muted-foreground text-sm">
              <span>
                <Reply size={20} />
              </span>
              <span>
                {isOwnMessage
                  ? `You replied to ${msg.reply_to?.first_name}`
                  : `${msg.sender.first_name} replied to ${
                      isOwnMessage
                        ? `${msg.reply_to?.first_name}`
                        : "You"
                    }`}
              </span>
            </p>
            <div className="border rounded-md w-full bg-gray-400/30 text-gray-600 p-2 w-20 h-20 line-clamp-1">
              {/* <p className="line-clamp-2 text-wrap">{msg.reply_to?.content}</p> */}
              {
                renderMessage(msg.reply_to)
              }
            </div>
          </div>
        )}

        <div className={`flex items-center gap-2 group ${isOwnMessage? 'flex-row':'flex-row-reverse'}`}>
          <Reply
            onClick={() => setSelectedMessageToReplyTo(msg)}
            className="invisible group-hover:visible cursor-pointer"
          />
          <div
            className={`w-fit z-100 relative ${
              isOwnMessage ? "chat-bubble-sent" : "chat-bubble-received"
            }            
            `}
          >
            {!isOwnMessage && (
              <p className="text-xs font-semibold mb-1 text-primary">
                {msg.sender.first_name} {msg.sender.last_name}
              </p>
            )}
            

            {/* the content is here */}
            {
              renderMessage(msg)
            }

            <p
              className={`text-[10px] mt-1 ${
                isOwnMessage
                  ? "text-primary-foreground/70"
                  : "text-muted-foreground"
              }`}
            >
              {relativeTime(msg.created_at)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


const renderMessage = (msg:ChatMessage) => {
  switch (msg.content_type) {
    case "text":
      return <p className="text-sm text-wrap line">{msg.content}</p>;

    case "image":
      return <img className="rounded-md w-full h-full object-cover" src={msg.content} alt="" />;

    case "video":
      return <video src={msg.content} controls></video>

    default:
      return <p className="text-sm text-wrap">{msg.content}</p>;;
  }
}


export const MediaPreview = ({text}) => {
  const { text: cleanText, urls } = parseMessage(text);
  if (cleanText) return;

  return (
    <div className="flex gap-2 border-t-2 p-2">
      {
        urls.map((url,index)=>{
          return (
            <div
            key={index}
            className="h-20 w-20 rounded-sm overflow-hidden">
              <img
              src={url}
              className="w-full h-full object-cover"
              />
            </div>
          )
        })
      }
    </div>
  )
}