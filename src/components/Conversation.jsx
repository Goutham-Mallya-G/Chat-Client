import { useCallback, useEffect, useState } from "react"
import { Navigate } from "react-router"
import Avatar from "./Avatar.jsx"
import ChatWindow from "./ChatWindow.jsx"
import People from "./People.jsx"
import Profile from "./Profile.jsx"
import { api, getToken, logout } from "../lib/api.js"
import { useChatSocket } from "../lib/useChatSocket.js"

export default function Conversation() {
    return getToken() ? <Home /> : <Navigate to="/login" replace />
}

async function fetchData() {
    const [me, conversations, friends, incoming, sent] = await Promise.all(
        ["/users/me", "/conversations", "/friends", "/friends/requests", "/friends/requests/sent"].map((path) => api(path)),
    )
    return { me, conversations, friends, incoming, sent }
}

function Home() {
    const [data, setData] = useState(null)
    const [tab, setTab] = useState("Chats")
    const [active, setActive] = useState(null)
    const [error, setError] = useState("")

    const refresh = useCallback(
        () => fetchData().then((next) => { setData(next); setError("") }).catch((err) => setError(err.message)),
        [],
    )

    // Friend requests and new chats have no push event on the server, so poll for them.
    useEffect(() => {
        refresh()
        const timer = setInterval(refresh, 10000)
        return () => clearInterval(timer)
    }, [refresh])

    const onPresence = useCallback((presence) => {
        setData((old) => old && {
            ...old,
            friends: old.friends.map((f) => f.id === presence.userId ? { ...f, userStatus: presence.userStatus, lastSeen: presence.lastSeen } : f),
        })
    }, [])

    const socket = useChatSocket(onPresence)

    async function run(action) {
        try {
            await action()
            await refresh()
        } catch (err) {
            setError(err.message)
        }
    }

    function openChat(friendId) {
        run(async () => {
            setActive(await api(`/conversations/${friendId}`, { method: "POST" }))
            setTab("Chats")
        })
    }

    if (!data) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 dark:bg-gray-950">
                <p>{error || "Loading..."}</p>
                {error && <button onClick={logout} className="btn">Back to login</button>}
            </div>
        )
    }

    const { me, conversations, friends, incoming, sent } = data
    const friendById = (id) => friends.find((f) => f.id === id)
    const friendsWithoutChat = friends.filter((f) => !conversations.some((c) => c.friendId === f.id))

    const item = (key, picture, name, subtitle, friend, onClick, selected) => (
        <li key={key}>
            <button onClick={onClick} className={`flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800 border-l-4 ${selected ? "border-brand-500 bg-brand-50 dark:bg-brand-950/50" : "border-transparent"}`}>
                <Avatar src={picture} name={name} online={friend?.userStatus === "ONLINE"} />
                <span className="min-w-0">
                    <span className="block truncate font-medium">{name}</span>
                    <span className="block truncate text-sm text-gray-500 dark:text-gray-400">{subtitle}</span>
                </span>
            </button>
        </li>
    )

    return (
        <div className="flex h-dvh overflow-hidden bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
                <aside className={`w-full flex-col border-r border-gray-200 dark:border-gray-800 md:flex md:w-80 md:shrink-0 ${active ? "hidden" : "flex"}`}>
                    <header className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 px-4 py-3">
                        <Avatar src={me.profilePic} name={me.name} />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{me.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{socket.connected ? "Connected" : "Connecting..."}</p>
                        </div>
                        <button onClick={logout} className="cursor-pointer rounded-lg px-2 py-1.5 text-sm font-medium text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">Logout</button>
                    </header>

                    <nav className="flex border-b border-gray-200 dark:border-gray-800">
                        {["Chats", "People", "Profile"].map((name) => (
                            <button key={name} onClick={() => setTab(name)} className={`flex-1 cursor-pointer py-2 text-sm font-semibold ${tab === name ? "border-b-2 border-brand-600 text-brand-600 dark:text-brand-400" : "text-gray-500 dark:text-gray-400"}`}>
                                {name}{name === "People" && incoming.length > 0 && ` (${incoming.length})`}
                            </button>
                        ))}
                    </nav>

                    {error && <p role="alert" className="bg-red-100 dark:bg-red-950 px-4 py-2 text-sm text-red-800 dark:text-red-300">{error}</p>}

                    <div className="flex-1 overflow-y-auto">
                        {tab === "Chats" && (
                            <>
                                <ul>
                                    {conversations.map((c) => item(c.conversationId, c.profilePicture, c.friendName, friendById(c.friendId)?.about, friendById(c.friendId), () => setActive(c), active?.conversationId === c.conversationId))}
                                </ul>
                                {friendsWithoutChat.length > 0 && <h2 className="heading">Start a chat</h2>}
                                <ul>
                                    {friendsWithoutChat.map((f) => item(f.id, f.profilePic, f.name, f.about, f, () => openChat(f.id)))}
                                </ul>
                                {friends.length === 0 && <p className="p-4 text-sm text-gray-500 dark:text-gray-400">No friends yet. Find someone in the People tab.</p>}
                            </>
                        )}
                        {tab === "People" && <People friends={friends} incoming={incoming} sent={sent} run={run} />}
                        {tab === "Profile" && <Profile me={me} onSaved={(user) => setData((old) => ({ ...old, me: user }))} />}
                    </div>
                </aside>

                {active ? (
                    <ChatWindow key={active.conversationId} chat={active} friend={friendById(active.friendId)} me={me} onBack={() => setActive(null)} {...socket} />
                ) : (
                    <div className="hidden flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950 text-gray-500 dark:text-gray-400 md:flex">Select a chat to start messaging</div>
                )}
        </div>
    )
}
