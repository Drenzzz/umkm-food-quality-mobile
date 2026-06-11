import { Capacitor, CapacitorHttp } from "@capacitor/core"

import type { AuthUser } from "@/lib/auth"


export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000"

// Registered by AuthProvider on mount so the API layer can trigger sign-out
// without importing React context (which would create a circular dependency).
let _onUnauthorized: (() => void) | null = null

export function registerUnauthorizedHandler(handler: () => void): void {
  _onUnauthorized = handler
}

export function unregisterUnauthorizedHandler(): void {
  _onUnauthorized = null
}


type LoginResponse = {
  access_token: string
  token_type: string
  expires_in_minutes: number
  email_verified_at: string | null
}


export type DetectResponse = {
  id: number
  label: string
  label_key: string
  confidence_score: number
  raw_score: number
  threshold_used: number
  model_version: string
  explanation: string
  image_url: string
  created_at: string
}


export type HistoryListItem = {
  id: number
  label: string
  label_key: string
  confidence_score: number
  image_url: string
  created_at: string
}


export type HistoryDetailResponse = {
  id: number
  label: string
  label_key: string
  confidence_score: number
  raw_score: number
  threshold_used: number
  model_version: string
  explanation: string
  image_url: string
  created_at: string
}


export type AdminDashboardResponse = {
  total_detections: number
  total_layak_jual: number
  total_tidak_layak_jual: number
  active_model_version: string
}


export type AdminDetectionItem = {
  id: number
  user_id: number
  label: string
  label_key: string
  confidence_score: number
  model_version: string
  created_at: string
}


export type AdminDetectionDetailResponse = {
  id: number
  user_id: number
  label: string
  label_key: string
  confidence_score: number
  raw_score: number
  threshold_used: number
  model_version: string
  explanation: string
  image_url: string
  created_at: string
  active_model_id: string
  prediction_mode: string
  class_indices: Record<string, number>
}


export type AdminDetectionListResponse = {
  items: AdminDetectionItem[]
}


export type AdminModelItemResponse = {
  experiment_id: string
  model_family: string
  threshold: number
  status: string
  is_active: boolean
  model_file_available: boolean
  class_indices_file_available: boolean
  passed_quality_gate: boolean | null
  collapse_flags: string[]
  quality_sample_count: number | null
}


export type AdminModelRegistryResponse = {
  active_model_id: string
  models: AdminModelItemResponse[]
}


type RegisterPayload = {
  name: string
  email: string
  password: string
}


type LoginPayload = {
  email: string
  password: string
}


type DetectPayload = {
  image_url: string
}


type UpdateProfilePayload = {
  name: string
  email: string
  current_password: string
}


type ChangePasswordPayload = {
  current_password: string
  new_password: string
}


type ForgotPasswordPayload = {
  email: string
}


type ResetPasswordPayload = {
  token: string
  new_password: string
}


type DeleteAccountPayload = {
  current_password: string
}


export type MessageResponse = {
  message: string
}


type VerifyEmailPayload = {
  token: string
}


export async function registerUser(payload: RegisterPayload): Promise<AuthUser> {
  return request<AuthUser>("/auth/register", {
    method: "POST",
    data: payload,
  })
}


export async function loginUser(payload: LoginPayload): Promise<LoginResponse> {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    data: payload,
  })
}


export async function fetchCurrentUser(token: string): Promise<AuthUser> {
  return request<AuthUser>("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function updateProfile(token: string, payload: UpdateProfilePayload): Promise<AuthUser> {
  return request<AuthUser>("/auth/me", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: payload,
  })
}


export async function changePassword(token: string, payload: ChangePasswordPayload): Promise<AuthUser> {
  return request<AuthUser>("/auth/change-password", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: payload,
  })
}


export async function requestPasswordReset(payload: ForgotPasswordPayload): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/forgot-password", {
    method: "POST",
    data: payload,
  })
}


export async function resetPassword(payload: ResetPasswordPayload): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/reset-password", {
    method: "POST",
    data: payload,
  })
}


export async function verifyEmail(payload: VerifyEmailPayload): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/verify-email", {
    method: "POST",
    data: payload,
  })
}


export async function resendVerification(token: string): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/resend-verification", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function deleteAccount(token: string, payload: DeleteAccountPayload): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/me", {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: payload,
  })
}


export async function detectProduct(token: string, payload: DetectPayload): Promise<DetectResponse> {
  return request<DetectResponse>("/detect", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: payload,
  })
}


export type HistoryListResponse = {
  items: HistoryListItem[]
}


type BulkDeleteHistoryPayload = {
  ids: number[]
}


export async function fetchHistoryList(token: string): Promise<HistoryListResponse> {
  return request<HistoryListResponse>("/history", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function fetchHistoryDetail(token: string, detectionId: string): Promise<HistoryDetailResponse> {
  return request<HistoryDetailResponse>(`/history/${detectionId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function fetchLatestHistory(token: string): Promise<HistoryDetailResponse> {
  return request<HistoryDetailResponse>("/history/latest", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function deleteHistoryItem(token: string, detectionId: number): Promise<MessageResponse> {
  return request<MessageResponse>(`/history/${detectionId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function deleteHistoryBulk(token: string, payload: BulkDeleteHistoryPayload): Promise<MessageResponse> {
  return request<MessageResponse>("/history", {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    data: payload,
  })
}


export async function fetchAdminDashboard(token: string): Promise<AdminDashboardResponse> {
  return request<AdminDashboardResponse>("/admin/dashboard", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function fetchAdminDetections(token: string): Promise<AdminDetectionListResponse> {
  return request<AdminDetectionListResponse>("/admin/detections", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function fetchAdminDetectionDetail(token: string, detectionId: string): Promise<AdminDetectionDetailResponse> {
  return request<AdminDetectionDetailResponse>(`/admin/detections/${detectionId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export async function fetchAdminModels(token: string): Promise<AdminModelRegistryResponse> {
  return request<AdminModelRegistryResponse>("/admin/models", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


type RequestOptions = {
  method: "DELETE" | "GET" | "PATCH" | "POST"
  headers?: Record<string, string>
  data?: unknown
}


class HttpRequestError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "HttpRequestError"
    this.status = status
  }
}


function buildRequestUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}


async function request<T>(path: string, options: RequestOptions): Promise<T> {
  const url = buildRequestUrl(path)

  if (shouldPreferFetchForLocalDev(url)) {
    return fetchRequest<T>(url, options)
  }

  if (Capacitor.isNativePlatform()) {
    try {
      const response = await CapacitorHttp.request({
        url,
        method: options.method,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        data: options.data,
      })

      if (response.status === 401) {
        _onUnauthorized?.()
        throw new HttpRequestError(401, extractNativeErrorMessage(response.status, response.data))
      }

      if (response.status < 200 || response.status >= 300) {
        throw new HttpRequestError(response.status, extractNativeErrorMessage(response.status, response.data))
      }

      return response.data as T
    } catch (error) {
      if (error instanceof HttpRequestError) {
        throw error
      }

      const nativeError = error instanceof Error ? error.message : "Unknown native request error"

      try {
        return await fetchRequest<T>(url, options)
      } catch (fetchError) {
        if (fetchError instanceof Error) {
          throw new Error(`Native request failed for ${url}: ${nativeError}. Fetch fallback failed: ${fetchError.message}`, { cause: fetchError })
        }

        throw new Error(`Native request failed for ${url}: ${nativeError}. Fetch fallback failed.`, { cause: fetchError })
      }
    }
  }

  return fetchRequest<T>(url, options)
}


function shouldPreferFetchForLocalDev(url: string): boolean {
  if (!Capacitor.isNativePlatform()) {
    return false
  }

  try {
    const parsed = new URL(url)
    return parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost"
  } catch {
    return false
  }
}


async function fetchRequest<T>(url: string, options: RequestOptions): Promise<T> {
  const response = await fetch(url, {
    method: options.method,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.data ? JSON.stringify(options.data) : undefined,
  })

  if (response.status === 401) {
    _onUnauthorized?.()
  }

  if (!response.ok) {
    throw new HttpRequestError(response.status, await extractFetchErrorMessage(response))
  }

  return (await response.json()) as T
}


function extractNativeErrorMessage(status: number, data: unknown): string {
  if (typeof data === "object" && data !== null && "detail" in data) {
    const detail = (data as { detail?: unknown }).detail
    if (typeof detail === "string") {
      return detail
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: string }
      if (typeof first?.msg === "string") {
        return first.msg
      }
    }
  }
  return `Request failed with status ${status}`
}


async function extractFetchErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { detail?: unknown }
    if (typeof payload.detail === "string") {
      return payload.detail
    }
    if (Array.isArray(payload.detail) && payload.detail.length > 0) {
      const first = payload.detail[0] as { msg?: string }
      if (typeof first?.msg === "string") {
        return first.msg
      }
    }
    return `Request failed with status ${response.status}`
  } catch {
    return `Request failed with status ${response.status}`
  }
}
