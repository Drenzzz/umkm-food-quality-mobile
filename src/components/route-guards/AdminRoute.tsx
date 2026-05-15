import { Navigate, Outlet } from "react-router-dom"

import { getStoredUser, isAdminUser } from "@/lib/auth"

export default function AdminRoute() {
  const user = getStoredUser()

  if (!isAdminUser(user)) {
    return <Navigate to="/app/detect" replace />
  }

  return <Outlet />
}
