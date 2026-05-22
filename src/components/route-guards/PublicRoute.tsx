import { Navigate, Outlet } from "react-router-dom"

import { getStoredToken, getStoredUser, isAdminUser } from "@/lib/auth"


export default function PublicRoute() {
  const token = getStoredToken()
  const user = getStoredUser()

  if (!token || !user) {
    return <Outlet />
  }

  if (isAdminUser(user)) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <Navigate to="/app/detect" replace />
}
