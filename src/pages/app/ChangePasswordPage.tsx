import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowLeft, Eye, EyeOff, KeyRound } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { changePassword } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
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


export default function ChangePasswordPage() {
  const navigate = useNavigate()
  const { token, signOut } = useAuth()
  const { showToast } = useToast()
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [visibleField, setVisibleField] = useState<"current" | "new" | "confirm" | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")

    if (!token) {
      setErrorMessage("Authentication session is missing")
      return
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Password confirmation does not match")
      return
    }

    setIsSubmitting(true)

    try {
      await changePassword(token, {
        current_password: currentPassword,
        new_password: newPassword,
      })
      showToast({ type: "success", message: "Password updated. Please sign in again." })
      await signOut()
      navigate("/login", { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Password update failed"
      setErrorMessage(message)
      showToast({ type: "error", message })
    } finally {
      setIsSubmitting(false)
    }
  }

  function renderPasswordField(field: "current" | "new" | "confirm", label: string, value: string, onChange: (value: string) => void) {
    const isVisible = visibleField === field

    return (
      <div className="space-y-2">
        <Label htmlFor={`password-${field}`} className="text-xs font-semibold uppercase tracking-widest text-ink/60">
          {label}
        </Label>
        <div className="relative">
          <Input
            id={`password-${field}`}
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
    <motion.div initial="hidden" animate="show" className="space-y-6 pb-32">
      <motion.section custom={0} variants={fadeUp} className="space-y-4">
        <Link
          to="/app/profile"
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-semibold text-ink shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="h-1 w-8 bg-sage" />
            <span className="text-xs font-semibold uppercase tracking-widest text-sage">Security Settings</span>
          </div>
          <h1 className="font-serif text-5xl leading-none text-ink">Change Password</h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Update your password and sign in again with the new credentials.
          </p>
        </div>
      </motion.section>

      <motion.section custom={1} variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="absolute inset-x-0 top-0 h-2 bg-sage" />
          <CardContent className="p-6 pt-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              {renderPasswordField("current", "Current Password", currentPassword, setCurrentPassword)}
              {renderPasswordField("new", "New Password", newPassword, setNewPassword)}
              {renderPasswordField("confirm", "Confirm New Password", confirmPassword, setConfirmPassword)}

              {errorMessage ? (
                <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                  {errorMessage}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-12 w-full rounded-2xl border-2 border-ink bg-sage text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                <KeyRound className="h-4 w-4" />
                {isSubmitting ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.section>
    </motion.div>
  )
}
