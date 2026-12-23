"use client"
import { useState } from "react"
import Link from "next/link"

export default function LoginPage() {
  const [email, setEmail] = useState("test123@gmail.com")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const text = await res.text()
      let data
      try {
        data = JSON.parse(text)
      } catch {
        alert("Backend error (check Render logs):\n" + text.slice(0, 800))
        return
      }

      if (!res.ok) {
        alert(data.detail || data.message || "Login failed")
      } else {
        localStorage.setItem("loggedIn", "true")
        window.location.href = data.user?.is_staff ? "/admin" : "/shop"
      }
    } catch (err: any) {
      alert("REAL ERROR: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  const testConnection = async () => {
    try {
      const res = await fetch("/api/auth/login/", { method: "GET" })
      if (res.status === 405) {
        alert("✅ RENDER IS REACHABLE! Backend is awake (405 is correct)")
      } else {
        const t = await res.text()
        alert(`Status ${res.status}: ${t.slice(0, 300)}`)
      }
    } catch (err: any) {
      alert("Failed to fetch: " + err.message + "\nCheck next.config.js rewrites")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold mb-2">Welcome Back</h1>
        <p className="text-gray-500 mb-6 text-sm">Login to your account</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-600"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-600"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition"
          >
            {loading ? "Loading..." : "Login"}
          </button>
        </form>

        <button
          onClick={testConnection}
          className="w-full mt-3 text-sm text-gray-400"
        >
          Test Backend Connection
        </button>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-500">Don't have an account? </span>
          <Link href="/signup" className="font-medium underline">Sign up</Link>
        </div>

        <button
          onClick={async () => {
            await fetch("/api/auth/logout/", { method: "POST" }).catch(() => {})
            localStorage.removeItem("loggedIn")
            alert("Signed out")
          }}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition"        
          >
          Sign Out
        </button>
      </div>
    </div>
  )
}
