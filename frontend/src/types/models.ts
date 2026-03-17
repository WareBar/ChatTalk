import type { components,paths } from "./api";


export type UserProps = components["schemas"]["UserSerializers"]
export type ConversationProps = components["schemas"]["Conversation"]
export type CategoryProps = components["schemas"]["Category"]
export type MessageProps = components["schemas"]["Message"]

export interface ApiResponse<T> {
  results: T[]
  count: number
  next: string | null
  previous: string | null
}

export interface ChatReply {
  id: number
  content: string
  sender: UserProps,
  first_name:string,
  last_name:string
}

export interface ChatMessage {
  id: number
  content: string,
  content_type:string,
  sender: UserProps
  created_at: string
  conversation: string | number
  reply_to?: ChatReply | null
}