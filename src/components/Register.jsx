import { useNavigate } from "react-router"
import AuthForm from "./AuthForm.jsx"
import { api } from "../lib/api.js"

export default function Register() {
    const navigate = useNavigate()

    async function register(values) {
        await api("/auth/register", { method: "POST", body: values })
        navigate("/login", { state: { registered: true } })
    }

    return (
        <AuthForm
            title="Create your account"
            subtitle="It only takes a minute."
            showRules
            fields={[
                { name: "name", label: "Name", autoComplete: "name", minLength: 3, maxLength: 30 },
                { name: "username", label: "Username", autoComplete: "username", minLength: 3, maxLength: 30 },
                { name: "email", label: "Email", type: "email", placeholder: "you@example.com", autoComplete: "email" },
                { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 8, maxLength: 30 },
            ]}
            submitLabel="Create account"
            onSubmit={register}
            footerText="Already have an account?"
            footerLink="/login"
            footerLabel="Login"
        />
    )
}
