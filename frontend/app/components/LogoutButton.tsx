"use client"

export default function LogoutButton() {
  return (
    <button
      onClick={() => {
        localStorage.clear()
        window.location.href = "/login"
      }}
      className="fixed top-20 right-4 z-50 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium shadow"
    >
      Logout
    </button>
  )
}
