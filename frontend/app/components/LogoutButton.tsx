"use client"

export default function LogoutButton() {
  return (
  <div className="fixed top-0 left-0 right-0 z-50 h-12 bg-white shadow flex items-center justify-end px-4">
    <button
      onClick={() => {
        localStorage.clear()
        window.location.href = "/login"
      }}
      className="px-4 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium"
    >
      Logout
    </button>
  </div>
)
}
