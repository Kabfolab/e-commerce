"use client"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"

export default function LogoutButton() {
  const [loggedIn, setLoggedIn] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setLoggedIn(!!localStorage.getItem("access"))
  }, [pathname])

  if (!loggedIn) return null

  return (
    <button
      onClick={() => {
        localStorage.removeItem("access")
        localStorage.removeItem("refresh")
        window.location.href = "/login"
      }}
      className="fixed top-4 right-4 z-50 px-4 py-2 bg-black text-white rounded-lg text-sm font-medium shadow"
    >
      Logout
    </button>
  )
}
