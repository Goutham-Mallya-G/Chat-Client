import { useState } from "react"
import { Link } from "react-router"

// Mirrors the password pattern the API validates.
const PASSWORD_RULES = [
    ["8–30 characters", /^.{8,30}$/],
    ["Uppercase letter", /[A-Z]/],
    ["Lowercase letter", /[a-z]/],
    ["Number", /\d/],
    ["Special character", /[!@#$%^&*()_=+\-;':></?{}]/],
]

const FIELD = "w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-gray-900 dark:text-gray-100 outline-none transition placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"

function Logo({ className }) {
    return (
        <span className={`flex items-center gap-2 text-xl font-bold ${className}`}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-7">
                <path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
            </svg>
            Chat
        </span>
    )
}

export default function AuthForm({ title, subtitle, fields, submitLabel, onSubmit, notice, showRules, footerText, footerLink, footerLabel }) {
    const [values, setValues] = useState({})
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError("")
        setBusy(true)
        try {
            await onSubmit(values)
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <main className="relative flex min-h-dvh flex-col items-center justify-center bg-gray-100 dark:bg-gray-950 px-4 py-10">
            <Logo className="mb-6 text-brand-700 dark:text-brand-400" />
            <div className="w-full max-w-sm rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="pb-2 text-center">
                            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
                        </div>

                        {notice && <p role="status" className="rounded-lg border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950 px-3 py-2 text-sm text-green-800 dark:text-green-300">{notice}</p>}
                        {error && <p role="alert" className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>}

                        {fields.map(({ name, label, type = "text", ...rest }) => {
                            const isPassword = type === "password"
                            return (
                                <div key={name}>
                                    <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
                                    <div className="relative">
                                        <input
                                            {...rest}
                                            id={name}
                                            required
                                            type={isPassword && showPassword ? "text" : type}
                                            value={values[name] ?? ""}
                                            onChange={(e) => setValues({ ...values, [name]: e.target.value })}
                                            className={`${FIELD} ${isPassword ? "pr-16" : ""}`}
                                        />
                                        {isPassword && (
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                aria-pressed={showPassword}
                                                aria-label="Show password"
                                                className="absolute inset-y-0 right-0 cursor-pointer px-3 text-sm font-semibold text-brand-600 dark:text-brand-400"
                                            >
                                                {showPassword ? "Hide" : "Show"}
                                            </button>
                                        )}
                                    </div>
                                    {isPassword && showRules && (
                                        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                                            {PASSWORD_RULES.map(([rule, pattern]) => {
                                                const met = pattern.test(values[name] ?? "")
                                                return (
                                                    <li key={rule} className={met ? "text-green-700 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}>
                                                        <span aria-hidden="true">{met ? "✓" : "○"}</span> {rule}
                                                        <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    )}
                                </div>
                            )
                        })}

                        <button disabled={busy} className="w-full cursor-pointer rounded-lg bg-brand-700 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-200 disabled:cursor-default disabled:opacity-60">
                            {busy ? "Please wait..." : submitLabel}
                        </button>

                        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                            {footerText} <Link to={footerLink} className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">{footerLabel}</Link>
                        </p>
                    </form>
            </div>
        </main>
    )
}
