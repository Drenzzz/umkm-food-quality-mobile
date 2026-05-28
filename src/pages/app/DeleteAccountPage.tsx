import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { AlertTriangle, ArrowLeft, Eye, EyeOff, Trash2 } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { deleteAccount } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { useConfirm } from "@/lib/confirm-context"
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


export default function DeleteAccountPage() {
  const navigate = useNavigate()
  const { token, signOut } = useAuth()
  const { confirm } = useConfirm()
  const { showToast } = useToast()
  const [currentPassword, setCurrentPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")

    if (!token) {
      setErrorMessage("Authentication session is missing")
      return
    }

    const confirmed = await confirm({
      title: "Delete account?",
      description: "This will remove your profile, detection history, and active reset tokens.",
      confirmLabel: "Delete Account",
      cancelLabel: "Keep Account",
      variant: "destructive",
    })

    if (!confirmed) {
      return
    }

    setIsSubmitting(true)

    try {
      const response = await deleteAccount(token, { current_password: currentPassword })
      showToast({ type: "success", message: response.message })
      await signOut()
      navigate("/login", { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Account deletion failed"
      setErrorMessage(message)
      showToast({ type: "error", message })
    } finally {
      setIsSubmitting(false)
    }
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
            <span className="h-1 w-8 bg-rose" />
            <span className="text-xs font-semibold uppercase tracking-widest text-rose">Danger Zone</span>
          </div>
          <h1 className="font-serif text-5xl leading-none text-ink">Delete Account</h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Remove your account permanently after confirming your current password.
          </p>
        </div>
      </motion.section>

      <motion.section custom={1} variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="absolute inset-x-0 top-0 h-2 bg-rose" />
          <CardContent className="space-y-6 p-6 pt-8">
            <div className="rounded-[1.5rem] border-2 border-ink bg-rose/10 p-4 shadow-brutal-xs">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 rounded-full border-2 border-ink bg-white p-2 text-rose shadow-brutal-xs">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div className="space-y-1">
                  <p className="font-semibold text-ink">This action is permanent</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Your profile, detection history, and password reset records will be removed.
                  </p>
                </div>
              </div>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="delete-account-password" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
                  Current Password
                </Label>
                <div className="relative">
                  <Input
                    id="delete-account-password"
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    maxLength={128}
                    required
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    className={cn(inputClass, "pr-12")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 transition-colors hover:text-ink"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {errorMessage ? (
                <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                  {errorMessage}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-12 w-full rounded-2xl border-2 border-ink bg-rose text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                <Trash2 className="h-4 w-4" />
                {isSubmitting ? "Deleting..." : "Delete Account"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.section>
    </motion.div>
  )
}
