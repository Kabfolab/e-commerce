"use client"
import { useEffect, useState } from "react"
import Link from "next/link"

export default function Header() {
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    setLoggedIn(localStorage.getItem("loggedIn") === "true")
  }, [])

  const handleLogout = async () => {
    await fetch("/api/auth/logout/", { method: "POST" }).catch(() => {})
    localStorage.removeItem("loggedIn")
    window.location.href = "/login"
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto h-16 px-4 flex items-center justify-between">
        <Link href="/shop" className="text-lg font-bold tracking-tight">
          YourStore
        </Link>

        <nav className="flex items-center gap-2 sm:gap-5">
          <Link
            href="/shop"
            className="hidden sm:block text-sm font-medium text-gray-600 hover:text-black transition"
          >
            Shop
          </Link>

          <Link
            href={loggedIn ? "/cart" : "/login"}
            className="px-5 py-2.5 bg-black text-white rounded-full text-sm font-semibold active:scale-95 transition"
          >
            Cart
          </Link>

          {loggedIn ? (
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-gray-600 hover:text-red-600 transition"
            >
              Logout
            </button>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-black transition"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
