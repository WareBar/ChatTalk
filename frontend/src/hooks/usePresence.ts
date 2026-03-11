import { useEffect, useRef } from "react"
import { useQueryClient, useQuery } from "@tanstack/react-query"
import { useAuth } from "@/context/AuthContext"

function usePresence() {
  const socketRef = useRef<WebSocket | null>(null)
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const token = localStorage.getItem("accessToken");
  console.log('PRESENCING')
  const backendHost = "127.0.0.1:8000";
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const url = `${protocol}://${backendHost}/ws/user/?token=${token}`

  useEffect(() => {
    if (!user) return // !don't connect if not logged in

    const socket = new WebSocket(url)

    socketRef.current = socket

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.type === "presence") {
        queryClient.setQueryData(
          ["user-presence", data.user_id],
          {
            is_online: data.is_online,
            last_seen: data.last_seen,
          }
        )
      }
    }

    return () => {
      socket.close()
    }
  }, [user])

  return socketRef.current
}


function useUserPresence(userId: number) {
  return useQuery({
    queryKey: ["user-presence", userId],
    queryFn: () => null, // just a no-op
    enabled: !!userId,    // only run if userId exists
    staleTime: Infinity,  // data is managed by WebSocket, never stale
  })
}

export {usePresence, useUserPresence}