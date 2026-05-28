import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Mail } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { requestPasswordReset } from "@/lib/api"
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


export default function ForgotPasswordPage() {
  const { showToast } = useToast()
  const [email, setEmail] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")
    setSuccessMessage("")
    setIsSubmitting(true)

    try {
      const response = await requestPasswordReset({ email: email.trim() })
      setSuccessMessage(response.message)
      showToast({ type: "success", message: response.message })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Password reset request failed"
      setErrorMessage(message)
      showToast({ type: "error", message })
    } finally {
      setIsSubmitting(false)
    }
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
                <span className="h-1 w-8 bg-terracotta" />
                <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">Password Recovery</span>
              </div>
              <h1 className="font-serif text-4xl italic text-ink">Forgot Password</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Enter your email and we will send a reset link if the account exists.
              </p>
            </div>
          </motion.div>

          <motion.form custom={1} variants={fadeUp} onSubmit={handleSubmit} className="space-y-5 rounded-[2rem] border-2 border-ink bg-white p-6 shadow-brutal-sm">
            <div className="space-y-2">
              <Label htmlFor="forgot-email" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
                Email
              </Label>
              <Input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
              />
            </div>

            {successMessage ? (
              <p className="rounded-2xl border-2 border-sage bg-sage/10 px-4 py-3 text-sm font-medium text-sage">
                {successMessage}
              </p>
            ) : null}

            {errorMessage ? (
              <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                {errorMessage}
              </p>
            ) : null}

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileTap={{ scale: 0.97, x: 2, y: 2 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className={cn(
                "flex h-12 w-full items-center justify-center gap-2 border-2 border-ink bg-terracotta font-semibold text-cream shadow-brutal",
                "transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
                "disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-brutal",
              )}
            >
              <Mail className="h-4 w-4" />
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </motion.button>
          </motion.form>
        </motion.div>
      </div>

      <div className="fixed bottom-0 inset-x-0 h-1.5 bg-terracotta" />
    </div>
  )
}
