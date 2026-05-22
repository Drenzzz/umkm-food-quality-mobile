import { useEffect, useState } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import LoginPage from "./pages/auth/LoginPage"
import RegisterPage from "./pages/auth/RegisterPage"
import AppLayout from "./layouts/AppLayout"
import AdminLayout from "./layouts/AdminLayout"
import DetectPage from "./pages/app/DetectPage"
import HistoryPage from "./pages/app/HistoryPage"
import HistoryDetailPage from "./pages/app/HistoryDetailPage"
import ResultPage from "./pages/app/ResultPage"
import ProfilePage from "./pages/app/ProfilePage"
import AdminDashboard from "./pages/admin/AdminDashboard"
import AdminDetectionsPage from "./pages/admin/AdminDetectionsPage"
import AdminDetectionDetailPage from "./pages/admin/AdminDetectionDetailPage"
import ProtectedRoute from "./components/route-guards/ProtectedRoute"
import AdminRoute from "./components/route-guards/AdminRoute"
import PublicRoute from "./components/route-guards/PublicRoute"
import AuthBootstrapScreen from "./components/auth-bootstrap-screen"
import { clearAuthState, getStoredToken, getStoredUser, isAuthReady, setAuthReady } from "./lib/auth"
import { fetchCurrentUser } from "./lib/api"

function App() {
  const [isBootstrapping, setIsBootstrapping] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function bootstrapAuth() {
      const token = getStoredToken()
      const user = getStoredUser()

      if (!token || !user) {
        clearAuthState()
        if (isMounted) {
          setIsBootstrapping(false)
        }
        return
      }

      if (isAuthReady()) {
        if (isMounted) {
          setIsBootstrapping(false)
        }
        return
      }

      try {
        const freshUser = await fetchCurrentUser(token)
        window.localStorage.setItem("auth_user", JSON.stringify(freshUser))
        setAuthReady()
      } catch {
        clearAuthState()
      } finally {
        if (isMounted) {
          setIsBootstrapping(false)
        }
      }
    }

    void bootstrapAuth()

    return () => {
      isMounted = false
    }
  }, [])

  if (isBootstrapping) {
    return <AuthBootstrapScreen />
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* App Routes (User) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Navigate to="/app/detect" replace />} />
            <Route path="detect" element={<DetectPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="history/:detectionId" element={<HistoryDetailPage />} />
            <Route path="result/:detectionId" element={<ResultPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="detections" element={<AdminDetectionsPage />} />
              <Route path="detections/:detectionId" element={<AdminDetectionDetailPage />} />
            </Route>
          </Route>
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<PublicRoute />}>
          <Route index element={<Navigate to="/login" replace />} />
        </Route>
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
