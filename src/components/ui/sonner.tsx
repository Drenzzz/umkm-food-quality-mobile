import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "border-2 border-ink bg-white rounded-xl shadow-brutal-sm font-sans text-sm text-ink p-3 flex items-center gap-3 w-full",
          title: "font-semibold text-ink",
          description: "text-ink/60 text-xs mt-0.5",
          closeButton: "ml-auto shrink-0 text-ink/40 hover:text-ink transition-colors size-4",
          icon: "shrink-0",
          success: "border-sage bg-sage/10",
          error: "border-rose bg-rose/10",
          info: "border-terracotta bg-terracotta/10",
          warning: "border-amber-600 bg-amber-50",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
