import api from "@/utils/api";
import { type ConversationProps } from "@/types/models";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner";
import { useOnlineStatus } from "@/hooks/useOnlineStatus"

type ConversationPayload = {
    id?:number
    category?:number,
    creator?:number
    reference_code?:string
    participants?:number[]
    participants_ids?:number[],
    conversation_type?:"group" | "private"
    name?:string
    description?:string
}

type ParticipantsPayload = {
  conversationId: number
  user_ids: number[]
}

export function useConversation(conversationID?: number, onSuccessCallback?: () => void) {
    const queryClient = useQueryClient();
    const online = useOnlineStatus()  


    // fetch functionality
    const fetchConversation = async () => {
        const response = await api.get("api/conversation")
        return response.data
    }


    // fetch the conversation if id is provided
    const { data, isLoading: isFetching } = useQuery({
        queryKey: conversationID ? ["conversation-information", conversationID] : ["conversation-information-temp"],
        queryFn: () => fetchConversation(),
        enabled: !!conversationID,
        // ── offline support ──────────────────────
        staleTime: 1000 * 60 * 5,      // 5 mins — no refetch if still fresh
        gcTime: 1000 * 60 * 60 * 24,   // 24 hrs — keep cache even when unused
        retry: online ? 3 : 0,         // don't retry when offline
        // ────────────────────────────────────────
    })

    const cleanPayload = (payload: ConversationPayload) => {
        const result: Record<string, any> = {}
        for (const key in payload) {
        if (payload[key as keyof ConversationPayload] !== undefined) {
            result[key] = payload[key as keyof ConversationPayload]
        }
        }
        return result
    }

    // create or update mutation
      const mutation = useMutation<ConversationProps, Error, ConversationPayload>({
            mutationFn: async(payload:ConversationPayload) => {
                if (!online) throw new Error("You're offline.")  // ← block writes
                // clean the payload
                const cleanedData = cleanPayload({
                    ...payload
                })

                if (payload.id){
                    // update existng achievement
                    const response = await api.patch(`/api/conversation/${payload.id}/`,cleanedData)
                    return response.data
                } else {
                    const response = await api.post("/api/conversation/", cleanedData)
                    return response.data
                }
            },

            onSuccess: (variables) => {
                if (variables.id){
                    queryClient.invalidateQueries({ queryKey: ["conversation-information", variables.id] })
                }
                queryClient.invalidateQueries({ queryKey: ["conversations"] })
                toast.success(variables.id ? "Conversation updated successfully" : "Conversation created successfully")
                if (onSuccessCallback) onSuccessCallback()
            },

            onError: async (error: unknown, variables?: ConversationPayload) => {
            toast.error(`Failed to ${variables?.id ? "update" : "create"} conversation: ${variables?.name}`)
            console.error(error)
            }
      })

    //   delete mutation
        const deleteMutation = useMutation<void, Error, number>({
            mutationFn: async (id:number) => {
            if (!online) throw new Error("You're offline.")  // ← block writes
            await api.delete(`/api/conversation/${id}/`)
            },

            onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ["conversations"] })
            queryClient.removeQueries({ queryKey: ["conversation-information", id] })

            toast.success("Conversation deleted successfully")

            if (onSuccessCallback) onSuccessCallback()
            },

        })
        const addParticipantsMutation = useMutation({
            mutationFn: async ({ conversationId, user_ids }: ParticipantsPayload) => {
                if (!online) throw new Error("You're offline.")  // ← block writes
                const response = await api.post(
                `/api/conversation/${conversationId}/add-participants/`,
                { user_ids }
                )
                return response.data
            },

            onSuccess: (_, variables) => {
                queryClient.invalidateQueries({ queryKey: ["conversations"] })
                queryClient.invalidateQueries({ queryKey: ["conversation-information", variables.conversationId] })
                toast.success("Participants added successfully")
            },

            onError: (error) => {
                toast.error("Failed to add participants")
                console.error(error)
            }
        })


        const removeParticipantsMutation = useMutation({
        mutationFn: async ({ conversationId, user_ids }: ParticipantsPayload) => {
            if (!online) throw new Error("You're offline.")  // ← block writes
            const response = await api.post(
            `/api/conversation/${conversationId}/remove-participants/`,
            { user_ids }
            )
            return response.data
        },

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["conversations"] })
            queryClient.invalidateQueries({ queryKey: ["conversation-information", variables.conversationId] })
            toast.success("Participants removed successfully")
        },

        onError: (error) => {
            toast.error("Failed to remove participants")
            console.error(error)
        }
        })

  return {
    conversation: data,
    isFetching,
    isMutating: mutation.isPending,
    isDeleting: mutation.isPending,
    mutate: mutation.mutate,
    deleteConversation: deleteMutation.mutate,

    addParticipants: addParticipantsMutation.mutate,
    removeParticipants: removeParticipantsMutation.mutate,

    isAddingParticipants: addParticipantsMutation.isPending,
    isRemovingParticipants: removeParticipantsMutation.isPending,

  }

}


