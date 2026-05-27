import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"


type ErrorBannerProps = {
  message: string
  onRetry?: () => void
  className?: string
}


export function ErrorBanner({ message, onRetry, className }: ErrorBannerProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm text-destructive">{message}</p>
      {onRetry ? (
        <Button type="button" variant="link" className="h-auto p-0" onClick={onRetry}>
          Coba lagi
        </Button>
      ) : null}
    </div>
  )
}
