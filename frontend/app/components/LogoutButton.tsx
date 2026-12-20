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
    <button onClick={handleLogout} className="text-sm font-medium">
      Logout
    </button>
  )
}
