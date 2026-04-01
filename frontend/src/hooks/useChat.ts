// src/hooks/useChat.ts
import { useEffect, useRef, useState } from "react";
import { useNotificationSound } from "./useNotificationSound";
import type { ChatMessage } from "@/types/models";


// export type Message = {
//   id: number;
//   sender: { id: number; first_name: string; last_name: string; email: string };
//   content: string;
//   created_at: string;
//   conversation: string;
// };

export function useChat(referenceCode?: string) {
  const [data, setData] = useState<ChatMessage[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const playNotification = useNotificationSound();


  useEffect(() => {
    // Guard: don't connect if no reference code
    if (!referenceCode) return;

    const token = localStorage.getItem("accessToken");
    const backendHost = "127.0.0.1:8000";
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const url = `${protocol}://${backendHost}/ws/conversations/${referenceCode}/?token=${token}`;

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => console.log(`WebSocket connected to ${referenceCode}`);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === "message" && msg.conversation === referenceCode) {
        setData(prev => {
          // prevent duplicate id
          if (prev.some(m => m.id === msg.id)) return prev;

          return [...prev, msg];
        });

        const currentUserId = Number(localStorage.getItem("userId"));

        if (msg.sender.id !== currentUserId && document.hidden) {
          playNotification("receive");
        }
        else{
          playNotification("sent")
        }
      }
    };

    

    ws.onerror = (err) => console.error("WebSocket error", err);

    ws.onclose = () => console.log(`WebSocket disconnected from ${referenceCode}`);

    return () => {
      ws.close();
      wsRef.current = null;
      setData([]); // clear messages when switching rooms
    };
  }, [referenceCode, playNotification]);

  const sendData = (content: string, content_type:string,reply_to=undefined) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: "message.send", content, content_type,reply_to }));
  };

  return { data, sendData };
}