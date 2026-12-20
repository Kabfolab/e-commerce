"use client"
import { useEffect, useState } from "react"

export default function LogoutButton() {
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    setLoggedIn(localStorage.getItem("loggedIn") === "true")
  }, [])

  if (!loggedIn) return null

  const handleLogout = async () => {
    await fetch("/api/auth/logout/", { method: "POST" }).catch(() => {})
    localStorage.removeItem("loggedIn")
    window.location.href = "/login"
  }

  return (
    <div className="sticky top-0 z-50 flex justify-end px-4 py-3 bg-white/80 backdrop-blur border-b border-gray-100">
      <button
        onClick={handleLogout}
        className="px-5 py-2.5 bg-white border border-gray-300 rounded-full text-sm font-semibold shadow-sm active:scale-95 transition"
      >
        Logout
      </button>
    </div>
  )
}
