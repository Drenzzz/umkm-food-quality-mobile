import { MailCheck, RefreshCcw } from "lucide-react"

import { Button } from "@/components/ui/button"


type EmailVerificationBannerProps = {
  isResending: boolean
  onResend: () => void
}


export function EmailVerificationBanner({ isResending, onResend }: EmailVerificationBannerProps) {
  return (
    <div className="rounded-[1.75rem] border-2 border-ink bg-sage/10 p-4 shadow-brutal-xs">
      <div className="flex items-start gap-3">
        <div className="rounded-2xl border-2 border-ink bg-white p-2 shadow-brutal-xs">
          <MailCheck className="h-5 w-5 text-sage" />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <p className="font-semibold text-ink">Verify your email</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Some security actions work better after your email is verified.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-2xl border-2 border-ink bg-white px-4 shadow-brutal-xs"
            onClick={onResend}
            disabled={isResending}
          >
            <RefreshCcw className="h-4 w-4" />
            {isResending ? "Sending..." : "Resend Verification"}
          </Button>
        </div>
      </div>
    </div>
  )
}
