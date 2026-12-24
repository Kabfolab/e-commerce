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

  return (
    <div className="min-h-screen bg-white flex justify-center px-7">
      <div className="w-full max-w-md min-h-screen flex flex-col justify-center bg-gradient-to-b from-green-400 via-green-600 to-green-900">
        <div className="w-full bg-white rounded-[2rem] shadow-xl px-8 py-12">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🌿</div>
            <h1 className="text-3xl font-bold text-gray-900">Natural Herbs</h1>
            <p className="text-gray-500 mt-2">Login to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-4 rounded-2xl transition text-lg"
            >
              {loading ? "Loading..." : "Log In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-gray-900">No account? </span>
            <Link href="/signup" className="font-semibold text-green-600">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
