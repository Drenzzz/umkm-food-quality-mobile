export const TOKEN_STORAGE_KEY = "auth_token"
export const USER_STORAGE_KEY = "auth_user"
export const AUTH_READY_STORAGE_KEY = "auth_ready"

export type AuthUser = {
  id: number
  name: string
  email: string
  role: string
  created_at: string
}

export function getStoredToken(): string | null {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string): void {
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearStoredToken(): void {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export function getStoredUser(): AuthUser | null {
  const raw = window.localStorage.getItem(USER_STORAGE_KEY)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    window.localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
}

export function setStoredUser(user: AuthUser): void {
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
}

export function clearStoredUser(): void {
  window.localStorage.removeItem(USER_STORAGE_KEY)
}

export function clearAuthState(): void {
  clearStoredToken()
  clearStoredUser()
  window.localStorage.removeItem(AUTH_READY_STORAGE_KEY)
}

export function isAdminUser(user: AuthUser | null): boolean {
  return user?.role === "admin"
}

export function setAuthReady(): void {
  window.localStorage.setItem(AUTH_READY_STORAGE_KEY, "true")
}

export function isAuthReady(): boolean {
  return window.localStorage.getItem(AUTH_READY_STORAGE_KEY) === "true"
}
