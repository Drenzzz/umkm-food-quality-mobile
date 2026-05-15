import { Outlet, Link, useLocation } from "react-router-dom"

export default function AdminLayout() {
  const location = useLocation()

  const navItems = [
    { path: "/admin/dashboard", label: "Dashboard" },
    { path: "/admin/detections", label: "Detections" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Admin Panel</h1>
          <nav className="flex gap-4">
            <Link
              to="/app/detect"
              className="text-sm text-muted-foreground"
            >
              Back to App
            </Link>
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
