import { useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ArrowLeft, MailCheck, ShieldCheck } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { cn } from "@/lib/utils"


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  }),
}


export default function VerifyEmailInfoPage() {
  const [searchParams] = useSearchParams()
  const registeredEmail = useMemo(() => searchParams.get("email") ?? "", [searchParams])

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
                <span className="text-xs font-semibold uppercase tracking-widest text-sage">Next Step</span>
              </div>
              <h1 className="font-serif text-4xl italic text-ink">Check Your Email</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Your account is ready. Finish verification from the link we just sent.
              </p>
            </div>
          </motion.div>

          <motion.section custom={1} variants={fadeUp} className="space-y-5 rounded-[2rem] border-2 border-ink bg-white p-6 shadow-brutal-sm">
            <div className="rounded-[1.5rem] border-2 border-ink bg-sage/10 p-4 shadow-brutal-xs">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl border-2 border-ink bg-white p-2 shadow-brutal-xs">
                  <MailCheck className="h-5 w-5 text-sage" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-ink">Verification email sent</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {registeredEmail ? `We sent it to ${registeredEmail}.` : "Open your inbox and use the verification link."}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border-2 border-ink bg-cream p-4 shadow-brutal-xs">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl border-2 border-ink bg-white p-2 shadow-brutal-xs">
                  <ShieldCheck className="h-5 w-5 text-terracotta" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-ink">Need another link?</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    You can sign in first and resend verification from the home screen banner.
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/login"
              className={cn(
                "flex h-12 w-full items-center justify-center gap-2 border-2 border-ink bg-terracotta font-semibold text-cream shadow-brutal",
                "transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
              )}
            >
              Continue to Login
            </Link>
          </motion.section>
        </motion.div>
      </div>

      <div className="fixed bottom-0 inset-x-0 h-1.5 bg-sage" />
    </div>
  )
}
