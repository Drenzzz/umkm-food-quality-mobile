import { createContext, useCallback, useContext, useMemo, useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"


type ConfirmVariant = "default" | "destructive"

type ConfirmOptions = {
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmVariant
}

type ConfirmRequest = ConfirmOptions & {
  resolve: (confirmed: boolean) => void
}

type ConfirmContextValue = {
  confirm: (options: ConfirmOptions) => Promise<boolean>
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null)


export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<ConfirmRequest | null>(null)

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setRequest({ ...options, resolve })
    })
  }, [])

  const closeDialog = useCallback(
    (confirmed: boolean) => {
      request?.resolve(confirmed)
      setRequest(null)
    },
    [request],
  )

  const value = useMemo(() => ({ confirm }), [confirm])
  const isDestructive = request?.variant === "destructive"

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <AlertDialog open={Boolean(request)} onOpenChange={(open) => { if (!open) closeDialog(false) }}>
        <AlertDialogContent className="rounded-[2rem] border-2 border-ink bg-white shadow-brutal-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-3xl leading-none text-ink">
              {request?.title ?? "Confirm action"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">
              {request?.description ?? "This action needs confirmation."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => closeDialog(false)}
              className="h-11 rounded-2xl border-2 border-ink bg-white px-5 text-ink shadow-brutal-sm"
            >
              {request?.cancelLabel ?? "Cancel"}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => closeDialog(true)}
              className={isDestructive
                ? "h-11 rounded-2xl border-2 border-ink bg-rose px-5 text-cream shadow-brutal-sm hover:bg-rose/90"
                : "h-11 rounded-2xl border-2 border-ink bg-terracotta px-5 text-cream shadow-brutal-sm hover:bg-terracotta/90"}
            >
              {request?.confirmLabel ?? "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ConfirmContext.Provider>
  )
}


export function useConfirm(): ConfirmContextValue {
  const context = useContext(ConfirmContext)
  if (!context) throw new Error("useConfirm must be used inside ConfirmProvider")
  return context
}
