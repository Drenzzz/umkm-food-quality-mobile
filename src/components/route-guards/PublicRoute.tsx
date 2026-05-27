import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/lib/auth-context"

export default function PublicRoute() {
  const { token, isAdmin } = useAuth()

  if (!token) {
    return <Outlet />
  }

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <Navigate to="/app/detect" replace />
}
