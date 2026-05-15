import { Outlet, Link, useLocation } from "react-router-dom"

import { getStoredUser, isAdminUser } from "@/lib/auth"

export default function AppLayout() {
  const location = useLocation()
  const user = getStoredUser()
  const showAdminLink = isAdminUser(user)

  const navItems = [
    { path: "/app/detect", label: "Detect" },
    { path: "/app/history", label: "History" },
    { path: "/app/profile", label: "Profile" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">App</h1>
          <nav className="flex gap-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm ${
                  location.pathname === item.path
                    ? "font-bold text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {showAdminLink ? (
              <Link
                to="/admin/dashboard"
                className={`text-sm ${location.pathname.startsWith("/admin") ? "font-bold text-primary" : "text-muted-foreground"}`}
              >
                Admin
              </Link>
            ) : null}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
