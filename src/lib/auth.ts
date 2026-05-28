import { Preferences } from "@capacitor/preferences"

export const TOKEN_KEY = "auth_token"
export const USER_KEY = "auth_user"
export const AUTH_READY_KEY = "auth_ready"

export type AuthUser = {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  role: string
  created_at: string
}

export async function getStoredToken(): Promise<string | null> {
  const { value } = await Preferences.get({ key: TOKEN_KEY })
  return value
}

export async function setStoredToken(token: string): Promise<void> {
  await Preferences.set({ key: TOKEN_KEY, value: token })
}

export async function clearStoredToken(): Promise<void> {
  await Preferences.remove({ key: TOKEN_KEY })
}

export async function getStoredUser(): Promise<AuthUser | null> {
  const { value } = await Preferences.get({ key: USER_KEY })
  if (!value) return null
  try {
    return JSON.parse(value) as AuthUser
  } catch {
    await Preferences.remove({ key: USER_KEY })
    return null
  }
}

export async function setStoredUser(user: AuthUser): Promise<void> {
  await Preferences.set({ key: USER_KEY, value: JSON.stringify(user) })
}

export async function clearStoredUser(): Promise<void> {
  await Preferences.remove({ key: USER_KEY })
}

export async function clearAuthState(): Promise<void> {
  await Promise.all([
    Preferences.remove({ key: TOKEN_KEY }),
    Preferences.remove({ key: USER_KEY }),
    Preferences.remove({ key: AUTH_READY_KEY }),
  ])
}

export async function setAuthReady(): Promise<void> {
  await Preferences.set({ key: AUTH_READY_KEY, value: "true" })
}

export async function isAuthReady(): Promise<boolean> {
  const { value } = await Preferences.get({ key: AUTH_READY_KEY })
  return value === "true"
}

export function isAdminUser(user: AuthUser | null): boolean {
  return user?.role === "admin"
}
