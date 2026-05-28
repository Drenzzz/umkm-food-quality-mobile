import { useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowLeft, Eye, EyeOff, KeyRound } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { resetPassword } from "@/lib/api"
import { useToast } from "@/lib/toast-context"
import { cn } from "@/lib/utils"


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  }),
}


const inputClass = cn(
  "h-12 border-2 border-ink bg-cream px-4 text-base shadow-brutal-sm",
  "placeholder:text-ink/30 focus-visible:ring-0 focus-visible:border-terracotta",
  "focus-visible:shadow-brutal-primary transition-all",
)


export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [visibleField, setVisibleField] = useState<"new" | "confirm" | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const resetToken = useMemo(() => searchParams.get("token") ?? "", [searchParams])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")

    if (!resetToken) {
      setErrorMessage("Reset token is missing")
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Password confirmation does not match")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await resetPassword({ token: resetToken, new_password: newPassword })
      showToast({ type: "success", message: response.message })
      navigate("/login", { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Password reset failed"
      setErrorMessage(message)
      showToast({ type: "error", message })
    } finally {
      setIsSubmitting(false)
    }
  }

  function renderPasswordField(field: "new" | "confirm", label: string, value: string, onChange: (value: string) => void) {
    const isVisible = visibleField === field

    return (
      <div className="space-y-2">
        <Label htmlFor={`reset-password-${field}`} className="text-xs font-semibold uppercase tracking-widest text-ink/60">
          {label}
        </Label>
        <div className="relative">
          <Input
            id={`reset-password-${field}`}
            type={isVisible ? "text" : "password"}
            minLength={8}
            maxLength={128}
            required
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={cn(inputClass, "pr-12")}
          />
          <button
            type="button"
            onClick={() => setVisibleField(isVisible ? null : field)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 transition-colors hover:text-ink"
            aria-label={isVisible ? "Hide password" : "Show password"}
          >
            {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-cream paper-texture px-6 py-12">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] w-full max-w-sm items-center">
        <motion.div initial="hidden" animate="show" className="w-full space-y-6">
          <motion.div custom={0} variants={fadeUp} className="space-y-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-semibold text-ink shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="h-1 w-8 bg-sage" />
                <span className="text-xs font-semibold uppercase tracking-widest text-sage">Reset Access</span>
              </div>
              <h1 className="font-serif text-4xl italic text-ink">Reset Password</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Set a fresh password for your account and then sign in again.
              </p>
            </div>
          </motion.div>

          <motion.form custom={1} variants={fadeUp} onSubmit={handleSubmit} className="space-y-5 rounded-[2rem] border-2 border-ink bg-white p-6 shadow-brutal-sm">
            {!resetToken ? (
              <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                Reset token is missing
              </p>
            ) : null}

            {renderPasswordField("new", "New Password", newPassword, setNewPassword)}
            {renderPasswordField("confirm", "Confirm New Password", confirmPassword, setConfirmPassword)}

            {errorMessage ? (
              <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                {errorMessage}
              </p>
            ) : null}

            <motion.button
              type="submit"
              disabled={isSubmitting || !resetToken}
              whileTap={{ scale: 0.97, x: 2, y: 2 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className={cn(
                "flex h-12 w-full items-center justify-center gap-2 border-2 border-ink bg-sage font-semibold text-cream shadow-brutal",
                "transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
                "disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-brutal",
              )}
            >
              <KeyRound className="h-4 w-4" />
              {isSubmitting ? "Resetting..." : "Reset Password"}
            </motion.button>
          </motion.form>
        </motion.div>
      </div>

      <div className="fixed bottom-0 inset-x-0 h-1.5 bg-sage" />
    </div>
  )
}
