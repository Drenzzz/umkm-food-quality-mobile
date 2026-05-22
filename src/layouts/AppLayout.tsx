import { Outlet, Link } from "react-router-dom"
import { CircleUserRound } from "lucide-react"

import { getStoredUser, isAdminUser } from "@/lib/auth"
import AppBottomNav from "@/components/app-bottom-nav"

export default function AppLayout() {
  const user = getStoredUser()
  const showAdminLink = isAdminUser(user)

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-md items-center justify-between px-5 py-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight">FOODQCHECK</h1>
          </div>

          <div className="flex items-center gap-3">
            {showAdminLink ? (
              <Link to="/admin/dashboard" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                Admin
              </Link>
            ) : null}
            <Link
              to="/app/profile"
              className="flex h-10 w-10 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:text-foreground"
            >
              <CircleUserRound className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-6">
        <Outlet />
      </main>

      <AppBottomNav />
    </div>
  )
}
