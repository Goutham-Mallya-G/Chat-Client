import { useState } from "react"
import { api } from "../lib/api.js"

export default function Profile({ me, onSaved }) {
    const [profile, setProfile] = useState({ name: me.name, about: me.about ?? "", profilePic: me.profilePic ?? "" })
    const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" })
    const [status, setStatus] = useState("")

    async function submit(event, action, message) {
        event.preventDefault()
        try {
            await action()
            setStatus(message)
        } catch (err) {
            setStatus(err.message)
        }
    }

    const saveProfile = async () => onSaved(await api("/users/profile", { method: "PUT", body: profile }))
    const savePassword = async () => {
        await api("/users/password", { method: "PATCH", body: passwords })
        setPasswords({ currentPassword: "", newPassword: "" })
    }

    const field = (state, setState, name, label, props) => (
        <label className="block text-sm">
            {label}
            <input {...props} value={state[name]} onChange={(e) => setState({ ...state, [name]: e.target.value })} className="input mt-1" />
        </label>
    )

    return (
        <div className="space-y-6 p-4">
            {status && <p role="status" className="rounded-md bg-gray-100 dark:bg-gray-800 px-3 py-2 text-sm">{status}</p>}
            <form onSubmit={(e) => submit(e, saveProfile, "Profile saved")} className="space-y-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">@{me.username} · {me.email}</p>
                {field(profile, setProfile, "name", "Name", { required: true, minLength: 3, maxLength: 30 })}
                {field(profile, setProfile, "about", "About", { maxLength: 50 })}
                {field(profile, setProfile, "profilePic", "Picture URL", { type: "url", maxLength: 255 })}
                <button className="btn">Save profile</button>
            </form>
            <form onSubmit={(e) => submit(e, savePassword, "Password updated")} className="space-y-3">
                {field(passwords, setPasswords, "currentPassword", "Current password", { type: "password", required: true })}
                {field(passwords, setPasswords, "newPassword", "New password", { type: "password", required: true })}
                <button className="btn">Change password</button>
            </form>
        </div>
    )
}
