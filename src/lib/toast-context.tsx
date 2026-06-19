import { createContext, useCallback, useContext, useMemo } from "react"
import { toast } from "sonner"

import { Toaster } from "@/components/ui/sonner"


export type ToastType = "success" | "error" | "info" | "warning"

export type ToastItem = {
  id: string
  type: ToastType
  message: string
}

type ShowToastInput = {
  type?: ToastType
  message: string
  duration?: number
}

type ToastContextValue = {
  showToast: (input: ShowToastInput) => string
  dismissToast: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)
const DEFAULT_TOAST_DURATION = 4000


export function ToastProvider({ children }: { children: React.ReactNode }) {
  const dismissToast = useCallback((id: string) => {
    toast.dismiss(id)
  }, [])

  const showToast = useCallback(
    ({ type = "info", message, duration = DEFAULT_TOAST_DURATION }: ShowToastInput) => {
      return String(toast[type](message, { duration }))
    },
    [],
  )

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster position="top-center" closeButton visibleToasts={4} />
    </ToastContext.Provider>
  )
}


export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error("useToast must be used inside ToastProvider")
  return context
}
