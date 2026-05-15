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
import ProtectedRoute from "./components/route-guards/ProtectedRoute"
import AdminRoute from "./components/route-guards/AdminRoute"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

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
            </Route>
          </Route>
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
