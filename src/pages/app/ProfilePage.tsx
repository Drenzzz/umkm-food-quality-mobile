import { useNavigate } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { clearAuthState, getStoredUser, isAdminUser } from "@/lib/auth"


export default function ProfilePage() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const showAdminActions = isAdminUser(user)

  function handleLogout() {
    clearAuthState()
    navigate("/login", { replace: true })
  }

  return (
    <div className="space-y-6 px-1">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">Kelola informasi akun dan akses keluar dari aplikasi.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{user?.name ?? "Guest"}</CardTitle>
          <CardDescription>{user?.email ?? "No email available"}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">Role</span>
            <Badge variant={showAdminActions ? "default" : "secondary"}>{user?.role ?? "unknown"}</Badge>
          </div>

          {showAdminActions ? (
            <Button variant="outline" className="w-full" onClick={() => navigate("/admin/dashboard")}> 
              Open Admin Dashboard
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <Button variant="destructive" className="w-full" onClick={handleLogout}>
        Logout
      </Button>
    </div>
  )
}
