import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"


type EmptyStateProps = {
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  icon?: React.ReactNode
  className?: string
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-16 text-center",
        className
      )}
    >
      {icon ? (
        <div className="flex h-16 w-16 items-center justify-center border-2 border-ink bg-paper shadow-brutal-sm">
          {icon}
        </div>
      ) : (
        <div className="flex h-16 w-16 items-center justify-center border-2 border-ink bg-paper shadow-brutal-sm">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            className="text-ink/40"
          >
            <rect x="4" y="4" width="20" height="20" rx="1" stroke="currentColor" strokeWidth="2" />
            <path d="M9 14h10M14 9v10" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          </svg>
        </div>
      )}

      <div className="space-y-1">
        <p className="font-serif text-lg italic text-ink">{title}</p>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      {actionLabel && onAction ? (
        <Button
          variant="outline"
          onClick={onAction}
          className="border-2 border-ink shadow-brutal-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
        >
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
