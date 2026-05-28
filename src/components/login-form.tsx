import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "motion/react"
import { Eye, EyeOff } from "lucide-react"

import { type Variants } from "motion/react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fetchCurrentUser, loginUser } from "@/lib/api"
import { setStoredToken } from "@/lib/auth"
import { useAuth } from "@/lib/auth-context"
import { BrandLogo } from "@/components/brand/BrandLogo"


const fieldVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.32, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
}


export function LoginForm({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")
    setIsSubmitting(true)

    try {
      const loginResponse = await loginUser({ email, password })
      await setStoredToken(loginResponse.access_token)
      const user = await fetchCurrentUser(loginResponse.access_token)
      await signIn(loginResponse.access_token, user)
      navigate(user.role === "admin" ? "/admin/dashboard" : "/app/home", { replace: true })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Login failed")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className={cn("flex flex-col gap-0", className)}
      onSubmit={handleSubmit}
    >
      <motion.div
        custom={0}
        variants={fieldVariants}
        initial="hidden"
        animate="visible"
        className="mb-8 flex flex-col items-center gap-3"
      >
        <BrandLogo size="lg" />
        <div className="text-center">
          <h1 className="font-serif text-3xl italic text-ink">Masuk</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cek kualitas produk UMKM dalam sekejap
          </p>
        </div>
      </motion.div>

      <div className="flex flex-col gap-4">
        <motion.div custom={1} variants={fieldVariants} initial="hidden" animate="visible" className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="nama@email.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 border-2 border-ink bg-cream px-4 text-base shadow-brutal-sm placeholder:text-ink/30 focus-visible:ring-0 focus-visible:border-terracotta focus-visible:shadow-brutal-primary transition-all"
          />
        </motion.div>

        <motion.div custom={2} variants={fieldVariants} initial="hidden" animate="visible" className="flex flex-col gap-1.5">
          <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 border-2 border-ink bg-cream px-4 pr-12 text-base shadow-brutal-sm placeholder:text-ink/30 focus-visible:ring-0 focus-visible:border-terracotta focus-visible:shadow-brutal-primary transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </motion.div>

        <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="visible" className="-mt-1 text-right">
          <Link to="/forgot-password" className="text-sm font-semibold text-terracotta underline underline-offset-4">
            Forgot password?
          </Link>
        </motion.div>

        {errorMessage ? (
          <motion.p
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="border-l-2 border-rose pl-3 text-sm text-rose"
          >
            {errorMessage}
          </motion.p>
        ) : null}

        <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="visible">
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={{ scale: 0.97, x: 2, y: 2 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className={cn(
              "w-full h-12 border-2 border-ink bg-terracotta font-semibold text-cream shadow-brutal",
              "transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
              "disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-brutal"
            )}
          >
            {isSubmitting ? "Masuk..." : "Masuk"}
          </motion.button>
        </motion.div>
      </div>

        <motion.p
          custom={5}
          variants={fieldVariants}
        initial="hidden"
        animate="visible"
        className="mt-6 text-center text-sm text-muted-foreground"
      >
        Belum punya akun?{" "}
        <Link to="/register" className="font-semibold text-terracotta underline underline-offset-4">
          Daftar
        </Link>
      </motion.p>
    </form>
  )
}
