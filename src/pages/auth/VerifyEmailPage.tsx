import { useCallback, useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { ArrowLeft, MailCheck } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { fetchCurrentUser, verifyEmail } from "@/lib/api"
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


export default function VerifyEmailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { showToast } = useToast()
  const { token, refreshUser } = useAuth()
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const verificationToken = useMemo(() => (searchParams.get("token") ?? "").trim(), [searchParams])

  const handleVerify = useCallback(async () => {
    setErrorMessage("")

    if (!verificationToken) {
      setErrorMessage("Verification token is missing")
      return
    }

    setIsSubmitting(true)

    try {
      console.log("[VerifyEmail] sending token:", verificationToken, "len:", verificationToken.length)
      const response = await verifyEmail({ token: verificationToken })
      showToast({ type: "success", message: response.message })

      if (token) {
        const freshUser = await fetchCurrentUser(token)
        await refreshUser(freshUser)
        navigate("/app/home", { replace: true })
      } else {
        navigate("/login", { replace: true })
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Email verification failed"
      setErrorMessage(message)
      showToast({ type: "error", message })
    } finally {
      setIsSubmitting(false)
    }
  }, [verificationToken, token, refreshUser, navigate, showToast])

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
                <span className="text-xs font-semibold uppercase tracking-widest text-sage">Account Trust</span>
              </div>
              <h1 className="font-serif text-4xl italic text-ink">Verify Email</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Confirm your email before returning to the app.
              </p>
            </div>
          </motion.div>

          <motion.div custom={1} variants={fadeUp} className="space-y-5 rounded-[2rem] border-2 border-ink bg-white p-6 shadow-brutal-sm">
            <div className="rounded-[1.5rem] border-2 border-ink bg-sage/10 p-4 shadow-brutal-xs">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl border-2 border-ink bg-white p-2 shadow-brutal-xs">
                  <MailCheck className="h-5 w-5 text-sage" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-ink">Ready to verify</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Use the verification link token to activate your email address.
                  </p>
                </div>
              </div>
            </div>

            {!verificationToken ? (
              <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                Verification token is missing
              </p>
            ) : null}

            {errorMessage ? (
              <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                {errorMessage}
              </p>
            ) : null}

            <motion.button
              type="button"
              disabled={isSubmitting || !verificationToken}
              onClick={() => void handleVerify()}
              whileTap={{ scale: 0.97, x: 2, y: 2 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className={cn(
                "flex h-12 w-full items-center justify-center gap-2 border-2 border-ink bg-sage font-semibold text-cream shadow-brutal",
                "transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
                "disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-brutal",
              )}
            >
              <MailCheck className="h-4 w-4" />
              {isSubmitting ? "Verifying..." : "Verify Email"}
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      <div className="fixed bottom-0 inset-x-0 h-1.5 bg-sage" />
    </div>
  )
}
