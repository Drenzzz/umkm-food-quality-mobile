import { Outlet, Link, useLocation } from "react-router-dom"

import { PageTransition } from "@/components/motion/PageTransition"
import { cn } from "@/lib/utils"

export default function AdminLayout() {
  const location = useLocation()

  const navItems = [
    { path: "/admin/dashboard", label: "Dashboard" },
    { path: "/admin/detections", label: "Detections" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b-2 border-ink bg-background pt-safe">
        <div className="mx-auto flex max-w-md flex-col gap-4 px-5 py-4 sm:max-w-lg md:max-w-2xl">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-xl font-bold tracking-tight">Admin Panel</h1>
            <Link
              to="/app/detect"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Back to App
            </Link>
          </div>

          <nav className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "rounded-full border px-4 py-2 text-center text-sm font-medium transition-colors",
                  location.pathname === item.path
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-6 pb-16 sm:max-w-lg md:max-w-2xl">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  )
}
