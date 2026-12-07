import { Navigate, useLocation, useNavigate } from "react-router"
import AuthForm from "./AuthForm.jsx"
import { api, getToken, setToken } from "../lib/api.js"

export default function Login() {
    const navigate = useNavigate()
    const { state } = useLocation()

    if (getToken()) return <Navigate to="/conversation" replace />

    async function login(values) {
        const data = await api("/auth/login", { method: "POST", body: values })
        setToken(data.Message)
        navigate("/conversation")
    }

    return (
        <AuthForm
            title="Welcome back"
            subtitle="Sign in to continue chatting."
            fields={[
                { name: "email", label: "Email", type: "email", placeholder: "you@example.com", autoComplete: "email" },
                { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
            ]}
            submitLabel="Sign In"
            onSubmit={login}
            notice={state?.registered ? "Account created. Please sign in." : null}
            footerText="Don't have an account?"
            footerLink="/register"
            footerLabel="Register"
        />
    )
}
