import { useEffect, useRef, useState } from "react";
import { Search, Settings, Smile, Paperclip, Send,SearchX, Users, Image, LogOut, Menu, X, Hash, Loader2, Reply } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FloatingBlobs from "@/components/FloatingBlobs";
import api from "@/utils/api";
import { useInfiniteQuery, useQuery,useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import QueryWrapper from "@/components/QueryWrapper";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { relativeTime } from "@/utils/time_utils";
import type { ConversationProps, MessageProps, ChatMessage,ApiResponse, UserProps } from "@/types/models";
import { useChat } from "@/hooks/useChat";
import { useUserPresence } from "@/hooks/usePresence";
import { useConversation } from "@/hooks/useConversation";
import { useInView } from "react-intersection-observer";
import EmojiPicker from 'emoji-picker-react';
import {IconGif} from "@tabler/icons-react"




interface ConversationList {
  sidebarOpen:boolean
  setSelectedConversation:(arg0: ConversationProps)=>void
  selectedConversation: ConversationProps
  data: ApiResponse<ConversationProps>
  isLoading: boolean
  error:string,
  setSearch:(arg0:string)=>void;
  search:string
}


interface MessageContainer {
  selectedConversation: ConversationProps
  data:ApiResponse<MessageProps>,
  isLoading: boolean
  error:string,
  fetchNextPage:()=>void
  hasNextPage:boolean
  isFetchingNextPage:boolean
}

interface ConversationSettings {
  selectedConversation: ConversationProps
  participants:UserProps[]
}

interface MemberItemProps {
  participant:UserProps
}


interface MergeMessagesProps {
  id:string,
  content:string,
  sender:UserProps[]
  created_at:string,
  conversation:ConversationProps
  reply_to?:{
    id:string
    content:string,
    first_name:string
    last_name:string
    avatar:string
  }
}



const Chat = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState<string>("")
  const [selectedConversation, setSelectedConversation] = useState<ConversationProps>()
  const {user} = useAuth()




  const queryClient = useQueryClient();
  // fetch the conversation where the user is a participant
  const fetchUserConversations = async (userID:number, search_keyword:string) =>{
    const baseUrl = "api/conversation"
    const params = new URLSearchParams()
    params.set("participants",(userID).toString())
    if(search_keyword){
      params.set("search",search_keyword)
    }
    const separator = baseUrl.includes("?") ? "&" : "?"
    const response = await api.get(`${baseUrl}${separator}${params.toString()}`)
    return response.data
  }

  const fetchConversationMessage = async (conversationID: number, page:number) => {
    const response = await api.get(`api/message/?conversation=${conversationID}&page=${page}`)
    console.log(response)
    return response.data
  }
  
  const {data:conversations, isLoading:isFetchingConversations, error:conversationsError} = useQuery({
    queryKey:['conversations', search],
    queryFn: ()=>fetchUserConversations(user!.id, search),
    enabled:!!user //the query wont fetch if no user is given 
  })


  const {
    data:messages, isLoading:isFetchingMessages, error:messagesError,
    fetchNextPage, hasNextPage, isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["messages", selectedConversation?.id],

    queryFn: ({ pageParam = 1 }) =>
      fetchConversationMessage(selectedConversation!.id, pageParam),

    initialPageParam: 1,

    getNextPageParam: (lastPage) => {
      if (!lastPage.next) return undefined;

      // Extract page number from DRF next URL
      const url = new URL(lastPage.next);
      return Number(url.searchParams.get("page"));
    },

    enabled: !!selectedConversation?.id,
  });


  useEffect(() => {
  if (selectedConversation) {
    queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation.id] });
  }
}, [selectedConversation, queryClient]);

  return (
    <div className="h-screen relative flex flex-col overflow-hidden">
      <FloatingBlobs />
      {/* <Navbar /> */}

      <div className="relative z-10 flex-1 flex min-h-0 pt-16">
        {/* Mobile sidebar toggle */}
        <button
          className="md:hidden fixed bottom-20 left-4 z-30 w-12 h-12 rounded-full btn-gradient flex items-center justify-center shadow-lg"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="w-5 h-5 text-primary-foreground" /> : <Menu className="w-5 h-5 text-primary-foreground" />}
        </button>

        {/* Left sidebar - rooms */}
        <ConversationList
        sidebarOpen={sidebarOpen}
        setSelectedConversation={setSelectedConversation}
        setSearch={setSearch}
        search={search}
        selectedConversation={selectedConversation}
        data={conversations}
        isLoading={isFetchingConversations}
        error={conversationsError}
        />

        {/* Center - chat */}
        <MessagesContainer
        selectedConversation={selectedConversation}
        data={messages}
        isLoading={isFetchingMessages}
        error={messagesError}
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        />

        {/* Right sidebar - room info (hidden on mobile) */}
        <ConversationSettings
        selectedConversation={selectedConversation}
        participants={selectedConversation?.participants}
        />
      </div>
    </div>
  );
};



const ConversationList = ({
  sidebarOpen,
  setSelectedConversation, 
  selectedConversation,
  data, isLoading, error,
  setSearch, search

}:ConversationList) => {


  return (
        <aside className={`
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 fixed md:static inset-y-0 left-0 z-20 pt-16 md:pt-0
          w-72 border-r border-border/40 bg-card/90 backdrop-blur-xl transition-transform duration-300
          flex flex-col
        `}>
          <div className="p-4 border-b border-border/40">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
              placeholder="Search conversations" 
              className="pl-10 rounded-xl h-9 text-sm bg-muted/50"
              onChange={(e)=> setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <QueryWrapper
            data={data}
            isLoading={isLoading}
            error={error}
            noResultsComponent={
              <div className="flex  items-center justify-center col-span-3">
                <div className="">
                  <p className="flex items-center gap-1 text-primary">
                    <span>
                      <SearchX
                      size={'50'} 
                      />
                    </span>
                    <span>
                      0 {search} Rooms Found
                    </span>
                  </p>
                </div>
              </div>
            }
            >
              {
                data && <>
                {
                  data.results.map((conversation: ConversationProps)=>{
                    return (
                      <div 
                      key={conversation.id}
                      className={`w-full text-left p-3 rounded-xl transition-colors cursor-pointer  ${
                        selectedConversation?.id === conversation.id ? "bg-primary/10" : "hover:bg-muted/50"
                      }`}
                      onClick={()=>setSelectedConversation(conversation)}
                      >
                        {/* top */}
                        <p className="flex items-center justify-between">
                          {/* right */}
                          <span><Hash className="w-3.5 h-3.5 inline mr-1 " />{conversation.name}</span>

                          {/* left */}
                          <span className="text-xs text-muted-foreground">{conversation?.participants?.length} members</span>
                        </p>

                        {/* content */}
                        <p className="text-xs text-muted-foreground truncate">{conversation.last_message}</p>
                      </div>
                    )
                  })
                }
                </>
              }
            </QueryWrapper>
          </div>
        </aside>
  )
}


const MessagesContainer = ({
  selectedConversation,
  data, isLoading, error,
  fetchNextPage, hasNextPage, isFetchingNextPage
}:MessageContainer) => {

  const { user } = useAuth();
  const { data: liveMessages, sendData } = useChat(selectedConversation?.reference_code);
  const [text, setText] = useState<string>("");
  const [selectedMessageToReplyTo, setSelectedMessageToReplyTo] = useState<MessageProps | undefined>()
  const [allMessages, setAllMessages] = useState<MergeMessagesProps[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  

  const containerRef = useRef<HTMLDivElement | null>(null);



  const { ref, inView } = useInView({
    threshold: 0,
    root: containerRef.current,
  });



  const handleSend = () => {
    if (!text.trim()) return;

    if (selectedMessageToReplyTo){
      sendData(text, selectedMessageToReplyTo.id);
    }
    else{
      sendData(text)
    }
    setText("");
    setSelectedMessageToReplyTo(undefined) //TO CLOSE THE or hide the reply indicator after sending
  };

  // Combine API messages + live messages for the current room
  useEffect(() => {
    if (!data) return;

    const flattenedMessages = data?.pages.flatMap((page) => page.results) ?? [];
    console.log(flattenedMessages)
    const apiMessages = flattenedMessages.map(msg => ({
      id: msg.id,
      content: msg.content,
      sender: msg.sender,
      created_at: msg.created_at,
      conversation: selectedConversation?.reference_code,
      reply_to: msg.reply_to
        ? {
            id: msg.reply_to.id,
            content: msg.reply_to.content,
            first_name: msg.reply_to.sender?.first_name,
            last_name: msg.reply_to.sender?.last_name,
            avatar: msg.reply_to.sender?.avatar,
          }
        : null,
    }));

    const liveMsgs:ChatMessage[] = (liveMessages || [])
      .filter(msg => msg.conversation === selectedConversation?.reference_code)
      .map(msg => ({
        id: msg.id,
        content: msg.content,
        sender: msg.sender,
        created_at: msg.created_at,
        conversation: msg.conversation,
        reply_to: msg.reply_to
          ? {
              id: msg.reply_to.id,
              content: msg.reply_to.content,
              first_name: msg.reply_to.sender?.first_name,
              last_name: msg.reply_to.sender?.last_name,
              avatar: msg.reply_to.sender?.avatar,
            }
          : null,
      }));

    setAllMessages([...liveMsgs.reverse(),...apiMessages]);
  }, [data, data?.pages, liveMessages, selectedConversation?.reference_code]);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);


  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.scrollTop =
      containerRef.current.scrollHeight;
  }, [allMessages.length]);


  if (!selectedConversation) {
    return (
      <div className="flex-1 flex flex-col min-w-0 items-center justify-center">
        <p>No Conversation Selected, please select a conversation</p>
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col min-w-0 border min-h-0 relative">
      {/* Top bar */}
      <div className="h-14 border-b border-border/40 flex items-center justify-between px-4 bg-card/50 backdrop-blur-lg">
        <div>
          <h2 className="font-semibold text-foreground text-sm">
            <Hash className="w-3.5 h-3.5 inline mr-1" /> {selectedConversation.name}
          </h2>
          <p className="text-xs text-muted-foreground">{selectedConversation.participants.length} members online</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="w-8 h-8 rounded-lg"><Settings className="w-4 h-4" /></Button>
        </div>
      </div>

      {/* Messages */}
      <div
      ref={containerRef}
      className="flex flex-col-reverse flex-1 overflow-y-auto p-4 space-y-4 ">
        <QueryWrapper data={data} isLoading={isLoading} error={error}>
          {data && (
            data.results?.length === 0 ? (
              <div className="flex items-center justify-center h-full py-10">
                <div className="text-center space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">No messages yet</p>
                  <p className="text-xs text-muted-foreground/70">Start the conversation 🚀</p>
                </div>
              </div>
            ) : (
              allMessages.map((msg) => {
                return (
                  <MessageItem
                    msg={msg}
                    user={user}
                    setSelectedMessageToReplyTo={setSelectedMessageToReplyTo}
                  />
                )
              })
            )
          )}
        </QueryWrapper>
        <div ref={ref}>
          {isFetchingNextPage && <p className="flex gap-1 items-center justify-center"><span><Loader2 className="animate-spin"/></span><span>Loading...</span></p>}
        </div>
      </div>

      {/* Input */}
      {showEmojiPicker && (
        <div className="absolute z-1000 bottom-20 right-5">
          <EmojiPicker
          lazyLoadEmojis={true}
          onEmojiClick={(emojiObject)=>{
            setText(prev => prev + emojiObject.emoji);
          }}
          />
        </div>
      )}
      <div className="">
        {
          selectedMessageToReplyTo && (
            <div className="flex items-center justify-between px-5 border-t-2 py-2">
              <p>
                <span className="block">
                  {selectedMessageToReplyTo.sender.id === user?.id? "Replying to yourself": `Reply to ${selectedMessageToReplyTo.sender.first_name}`}
                  </span>
                <span className="text-sm text-muted-foreground line-clamp-2">{selectedMessageToReplyTo.content}</span>
              </p>
              <span className="">
                <X
                size={15}
                className="cursor-pointer"
                onClick={()=>setSelectedMessageToReplyTo(undefined)}
                />
              </span>
            </div>
          )
        }
        <div className="p-4 border-t border-border/40 bg-card/50 backdrop-blur-lg flex items-center gap-2">
          <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl shrink-0"><Paperclip className="w-4 h-4" /></Button>
          <Input
            placeholder="Type a message..."
            className="rounded-xl h-10 bg-muted/50 flex-1"
            value={text}
            onChange={(v) => setText(v.target.value)}
          />
          <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl shrink-0"
          onClick={()=>setShowEmojiPicker(!showEmojiPicker)}
          ><Smile className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="w-9 h-9 rounded-xl shrink-0"
          
          ><IconGif className="w-4 h-4" /></Button>
          <Button size="icon" className="w-9 h-9 rounded-xl btn-gradient border-0 shrink-0" onClick={handleSend}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </main>
  );
};


const ConversationSettings = ({
  selectedConversation,
  participants
}:ConversationSettings) => {

  const {user} = useAuth();
  const {removeParticipants, isRemovingParticipants} = useConversation();

  const handleLeaving = async () => {
    if (!user) return;
    try{
      await removeParticipants({conversationId: selectedConversation.id, user_ids: [user.id]})
    } catch (error) {
      console.log(error)
    }
  }

  if (!selectedConversation){
    return;
  }


  return (
    <aside className={`hidden lg:flex w-64 border-l border-border/40 bg-card/50 backdrop-blur-lg flex-col`}>
      <div className="p-4 border-b border-border/40">
        <h3 className="font-semibold text-foreground text-sm">Room Info</h3>
      </div>
      <div className="p-4 space-y-6 flex-1">
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Members ({participants.length})</h4>
          {
            participants.length === 0? (
              <p>No Members yet</p>
            )
            : (
              participants.map((participant) => (
                <MemberItem
                  key={participant.id}
                  participant={participant}
                />
              ))
            )
          }
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Shared Media</h4>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-square rounded-xl bg-muted flex items-center justify-center">
                <Image className="w-4 h-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-border/40">
        <Button 
        variant="outline" 
        className="w-full rounded-xl text-destructive hover:text-destructive"
        onClick={handleLeaving}
        disabled={isRemovingParticipants}
        >
          <LogOut className="w-4 h-4 mr-2" /> {isRemovingParticipants? "Leaving": "Leave"}
        </Button>
      </div>
    </aside>
  )
}


function MessageItem({ msg, user, setSelectedMessageToReplyTo }) {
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
            <div className="border rounded-md w-full bg-gray-400/30 text-gray-600 p-2">
              <p className="line-clamp-2 text-wrap">{msg.reply_to?.content}</p>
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
            }`}
          >
            {!isOwnMessage && (
              <p className="text-xs font-semibold mb-1 text-primary">
                {msg.sender.first_name} {msg.sender.last_name}
              </p>
            )}
            <p className="text-sm text-wrap">{msg.content}</p>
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


function MemberItem({ participant }:MemberItemProps) {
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




export default Chat;
