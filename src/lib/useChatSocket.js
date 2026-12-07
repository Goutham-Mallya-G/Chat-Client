import { useCallback, useEffect, useRef, useState } from "react"
import { Client } from "@stomp/stompjs"
import { WS_URL, getToken } from "./api.js"

export function useChatSocket(onPresence) {
    const clientRef = useRef(null)
    const [connected, setConnected] = useState(false)

    useEffect(() => {
        const client = new Client({
            brokerURL: WS_URL,
            connectHeaders: { Authorization: `Bearer ${getToken()}` },
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe("/user/queue/presence", (frame) => onPresence(JSON.parse(frame.body)))
                setConnected(true)
            },
            onWebSocketClose: () => setConnected(false),
        })
        client.activate()
        clientRef.current = client
        return () => {
            client.deactivate()
        }
    }, [onPresence])

    const subscribe = useCallback((conversationId, onMessage) => {
        const client = clientRef.current
        if (!client?.connected) return null
        const subscription = client.subscribe(`/topic/conversations/${conversationId}`, (frame) => onMessage(JSON.parse(frame.body)))
        return () => {
            if (client.connected) subscription.unsubscribe()
        }
    }, [])

    const send = useCallback((conversationId, content) => {
        clientRef.current.publish({ destination: "/app/chat.send", body: JSON.stringify({ conversationId, content }) })
    }, [])

    return { connected, subscribe, send }
}
