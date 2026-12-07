import { useEffect, useRef, useState } from "react"
import Avatar from "./Avatar.jsx"
import { api } from "../lib/api.js"
import { mergeMessages } from "../lib/messages.js"

const PAGE_SIZE = 30
const time = (value) => new Date(value).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })

// Mounted with key={conversationId}, so state starts fresh for each chat.
export default function ChatWindow({ chat, friend, me, connected, subscribe, send, onBack }) {
    const [messages, setMessages] = useState([])
    const [page, setPage] = useState(0)
    const [hasMore, setHasMore] = useState(false)
    const [text, setText] = useState("")
    const [error, setError] = useState("")
    const bottom = useRef(null)
    const id = chat.conversationId

    // Subscribe first, then load history, so nothing is missed. Runs again after a reconnect.
    useEffect(() => {
        const unsubscribe = connected ? subscribe(id, (message) => setMessages((old) => mergeMessages(old, [message]))) : null
        api(`/messages/${id}?page=0&size=${PAGE_SIZE}`)
            .then((data) => {
                setMessages((old) => mergeMessages(old, data.content))
                setHasMore(data.content.length === PAGE_SIZE)
            })
            .catch((err) => setError(err.message))
        return () => unsubscribe?.()
    }, [id, connected, subscribe])

    const lastId = messages.at(-1)?.id
    useEffect(() => {
        bottom.current?.scrollIntoView()
    }, [lastId])

    async function loadOlder() {
        try {
            const data = await api(`/messages/${id}?page=${page + 1}&size=${PAGE_SIZE}`)
            setMessages((old) => mergeMessages(old, data.content))
            setHasMore(data.content.length === PAGE_SIZE)
            setPage(page + 1)
        } catch (err) {
            setError(err.message)
        }
    }

    function submit(event) {
        event.preventDefault()
        const content = text.trim()
        if (!content || !connected) return
        send(id, content)
        setText("")
    }

    const online = friend?.userStatus === "ONLINE"
    const status = online ? "Online" : friend?.lastSeen ? `Last seen ${time(friend.lastSeen)}` : "Offline"

    return (
        <section className="flex min-w-0 flex-1 flex-col bg-gray-50 dark:bg-gray-950">
            <header className="flex h-[65px] items-center gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                <button onClick={onBack} className="btn-light md:hidden">Back</button>
                <Avatar src={chat.profilePicture} name={chat.friendName} online={online} />
                <div>
                    <p className="font-semibold">{chat.friendName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{status}</p>
                </div>
            </header>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
                {hasMore && <button onClick={loadOlder} className="btn-light mx-auto block">Load older messages</button>}
                {messages.length === 0 && <p className="text-center text-sm text-gray-500 dark:text-gray-400">No messages yet. Say hello!</p>}
                {messages.map((message) => {
                    const mine = message.senderId === me.id
                    return (
                        <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[75%] rounded-xl px-3 py-2 ${mine ? "bg-brand-700 text-white" : "border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"}`}>
                                <p className="break-words whitespace-pre-wrap">{message.content}</p>
                                <p className="text-right text-[11px] opacity-70">{time(message.createdAt)}</p>
                            </div>
                        </div>
                    )
                })}
                <div ref={bottom} />
            </div>

            {error && <p role="alert" className="bg-red-100 dark:bg-red-950 px-4 py-2 text-sm text-red-800 dark:text-red-300">{error}</p>}
            <form onSubmit={submit} className="flex gap-2 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3">
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Type a message" className="input" />
                <button disabled={!connected || !text.trim()} className="btn">Send</button>
            </form>
        </section>
    )
}
