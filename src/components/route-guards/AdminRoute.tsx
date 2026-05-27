import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/lib/auth-context"

export default function AdminRoute() {
  const { isAdmin } = useAuth()

  if (!isAdmin) {
    return <Navigate to="/app/detect" replace />
  }

  return <Outlet />
}
