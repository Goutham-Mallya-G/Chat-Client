export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080"
export const WS_URL = API_URL.replace(/^http/, "ws") + "/ws"

export const getToken = () => localStorage.getItem("token")
export const setToken = (token) => localStorage.setItem("token", token)
export const clearToken = () => localStorage.removeItem("token")

export function logout() {
    clearToken()
    window.location.assign("/login")
}

export async function api(path, { method = "GET", body } = {}) {
    const token = getToken()
    const headers = {}
    if (body) headers["Content-Type"] = "application/json"
    if (token && !path.startsWith("/auth/")) headers.Authorization = `Bearer ${token}`

    let response
    try {
        response = await fetch(API_URL + path, { method, headers, body: body && JSON.stringify(body) })
    } catch {
        throw new Error("Cannot reach the server")
    }

    if (response.status === 401 && !path.startsWith("/auth/")) {
        logout()
        throw new Error("Session expired")
    }

    const data = await response.json().catch(() => null)
    if (!response.ok) {
        // the API sends { error } or { field: message }
        throw new Error(data ? Object.values(data).join(" ") : `Request failed (${response.status})`)
    }
    return data
}
