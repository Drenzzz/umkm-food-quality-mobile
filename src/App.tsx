import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { domAnimation, LazyMotion } from "motion/react"

import AuthBootstrapScreen from "./components/auth-bootstrap-screen"
import RootErrorBoundary from "./components/root-error-boundary"
import AdminRoute from "./components/route-guards/AdminRoute"
import ProtectedRoute from "./components/route-guards/ProtectedRoute"
import PublicRoute from "./components/route-guards/PublicRoute"
import AppLayout from "./layouts/AppLayout"
import AdminLayout from "./layouts/AdminLayout"
import LoginPage from "./pages/auth/LoginPage"
import RegisterPage from "./pages/auth/RegisterPage"
import VerifyEmailInfoPage from "./pages/auth/VerifyEmailInfoPage"
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage"
import ResetPasswordPage from "./pages/auth/ResetPasswordPage"
import VerifyEmailPage from "./pages/auth/VerifyEmailPage"
import HomePage from "./pages/app/HomePage"
import DetectPage from "./pages/app/DetectPage"
import HistoryPage from "./pages/app/HistoryPage"
import HistoryDetailPage from "./pages/app/HistoryDetailPage"
import ResultPage from "./pages/app/ResultPage"
import GuidePage from "./pages/app/GuidePage"
import ProfilePage from "./pages/app/ProfilePage"
import EditProfilePage from "./pages/app/EditProfilePage"
import ChangePasswordPage from "./pages/app/ChangePasswordPage"
import DeleteAccountPage from "./pages/app/DeleteAccountPage"
import AdminDashboard from "./pages/admin/AdminDashboard"
import AdminDetectionsPage from "./pages/admin/AdminDetectionsPage"
import AdminDetectionDetailPage from "./pages/admin/AdminDetectionDetailPage"
import { AuthProvider, useAuth } from "./lib/auth-context"
import { ConfirmProvider } from "./lib/confirm-context"
import { ToastProvider } from "./lib/toast-context"
import { DeepLinkListener } from "./lib/deep-link"


function AppRoutes() {
  const { isBootstrapping } = useAuth()

  if (isBootstrapping) {
    return <AuthBootstrapScreen />
  }

  return (
    <BrowserRouter>
      <DeepLinkListener />
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email-info" element={<VerifyEmailInfoPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        <Route path="/verify-email" element={<VerifyEmailPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Navigate to="/app/home" replace />} />
            <Route path="home" element={<HomePage />} />
            <Route path="detect" element={<DetectPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="history/:detectionId" element={<HistoryDetailPage />} />
            <Route path="result/:detectionId" element={<ResultPage />} />
            <Route path="guide" element={<GuidePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="profile/edit" element={<EditProfilePage />} />
            <Route path="profile/password" element={<ChangePasswordPage />} />
            <Route path="profile/delete" element={<DeleteAccountPage />} />
          </Route>
        </Route>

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

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  )
}


function App() {
  return (
    <RootErrorBoundary>
      <ToastProvider>
        <ConfirmProvider>
          <AuthProvider>
            <LazyMotion features={domAnimation} strict>
              <AppRoutes />
            </LazyMotion>
          </AuthProvider>
        </ConfirmProvider>
      </ToastProvider>
    </RootErrorBoundary>
  )
}

export default App
