import { useState, useEffect } from "react"

export function useTyping(socket: WebSocket | null) {
  const [typingUsers, setTypingUsers] = useState<Record<number, string>>({})

  useEffect(() => {
    if (!socket) return

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.type === "typing") {
        setTypingUsers(prev => ({
          ...prev,
          [data.user_id]: data.first_name
        }))

        // auto remove after 3 seconds
        setTimeout(() => {
          setTypingUsers(prev => {
            const updated = { ...prev }
            delete updated[data.user_id]
            return updated
          })
        }, 3000)
      }

      if (data.type === "typing_stop") {
        setTypingUsers(prev => {
          const updated = { ...prev }
          delete updated[data.user_id]
          return updated
        })
      }
    }
  }, [socket])

  return typingUsers
}