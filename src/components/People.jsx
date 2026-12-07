import { useState } from "react"
import Avatar from "./Avatar.jsx"
import { api } from "../lib/api.js"

function Row({ user, children }) {
    return (
        <li className="flex items-center gap-3 px-4 py-2">
            <Avatar src={user.profilePic} name={user.name} />
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{user.name}</p>
                <p className="truncate text-sm text-gray-500 dark:text-gray-400">@{user.username}</p>
            </div>
            {children}
        </li>
    )
}

export default function People({ friends, incoming, sent, run }) {
    const [query, setQuery] = useState("")
    const [results, setResults] = useState(null)

    function search(event) {
        event.preventDefault()
        run(async () => setResults(await api(`/users/search?q=${encodeURIComponent(query)}`)))
    }

    const request = (path, method) => run(() => api(`/friends/request/${path}`, { method }))

    function action(user) {
        if (friends.some((f) => f.id === user.id)) return <span className="text-sm text-gray-500 dark:text-gray-400">Friends</span>
        if (sent.some((r) => r.receiver.id === user.id)) return <span className="text-sm text-gray-500 dark:text-gray-400">Requested</span>
        if (incoming.some((r) => r.sender.id === user.id)) return <button className="btn" onClick={() => request(`${user.id}/accept`, "PUT")}>Accept</button>
        return <button className="btn" onClick={() => request(user.id, "POST")}>Add</button>
    }

    return (
        <div>
            <form onSubmit={search} className="flex gap-2 p-4">
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or username" className="input" />
                <button className="btn">Search</button>
            </form>

            {results && (
                <ul>
                    {results.length === 0 && <li className="px-4 text-sm text-gray-500 dark:text-gray-400">No users found</li>}
                    {results.map((user) => <Row key={user.id} user={user}>{action(user)}</Row>)}
                </ul>
            )}

            {incoming.length > 0 && <h2 className="heading">Friend requests</h2>}
            <ul>
                {incoming.map(({ sender }) => (
                    <Row key={sender.id} user={sender}>
                        <button className="btn" onClick={() => request(`${sender.id}/accept`, "PUT")}>Accept</button>
                        <button className="btn-light" onClick={() => request(`${sender.id}/reject`, "PUT")}>Reject</button>
                    </Row>
                ))}
            </ul>

            {sent.length > 0 && (
                <details className="group">
                    <summary className="heading flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
                        Sent requests ({sent.length})
                        <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
                    </summary>
                    <ul>
                        {sent.map(({ receiver }) => (
                            <Row key={receiver.id} user={receiver}>
                                <button className="btn-light" onClick={() => request(`${receiver.id}/cancel`, "DELETE")}>Cancel</button>
                            </Row>
                        ))}
                    </ul>
                </details>
            )}
        </div>
    )
}
