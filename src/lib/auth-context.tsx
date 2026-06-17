import { createContext, useCallback, useContext, useEffect, useState } from "react"

import { fetchCurrentUser, registerUnauthorizedHandler, unregisterUnauthorizedHandler } from "@/lib/api"
import {
  type AuthUser,
  clearAuthState,
  getStoredToken,
  getStoredUser,
  isAdminUser,
  isAuthReady,
  setAuthReady,
  setStoredToken,
  setStoredUser,
} from "@/lib/auth"
import { clearLatestDetection } from "@/lib/detect"


type AuthState = {
  token: string | null
  user: AuthUser | null
  isBootstrapping: boolean
}

type AuthContextValue = AuthState & {
  isAdmin: boolean
  refreshUser: (user: AuthUser) => Promise<void>
  signIn: (token: string, user: AuthUser) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    user: null,
    isBootstrapping: true,
  })

  const signOut = useCallback(async () => {
    await clearAuthState()
    setState({ token: null, user: null, isBootstrapping: false })
  }, [])

  const signIn = useCallback(async (token: string, user: AuthUser) => {
    await setStoredToken(token)
    await setStoredUser(user)
    await setAuthReady()
    clearLatestDetection()
    setState({ token, user, isBootstrapping: false })
  }, [])

  const refreshUser = useCallback(async (user: AuthUser) => {
    await setStoredUser(user)
    setState((current) => ({ ...current, user }))
  }, [])

  useEffect(() => {
    registerUnauthorizedHandler(() => { void signOut() })
    return () => { unregisterUnauthorizedHandler() }
  }, [signOut])

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      const [token, user] = await Promise.all([getStoredToken(), getStoredUser()])

      if (!token || !user) {
        await clearAuthState()
        if (!cancelled) setState({ token: null, user: null, isBootstrapping: false })
        return
      }

      const ready = await isAuthReady()
      if (ready) {
        if (!cancelled) setState({ token, user, isBootstrapping: false })
        return
      }

      try {
        const freshUser = await fetchCurrentUser(token)
        await setStoredUser(freshUser)
        await setAuthReady()
        if (!cancelled) setState({ token, user: freshUser, isBootstrapping: false })
      } catch {
        await clearAuthState()
        if (!cancelled) setState({ token: null, user: null, isBootstrapping: false })
      }
    }

    void bootstrap()
    return () => { cancelled = true }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        ...state,
        isAdmin: isAdminUser(state.user),
        refreshUser,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
