import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "motion/react"
import { Eye, EyeOff } from "lucide-react"

import { type Variants } from "motion/react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { registerUser } from "@/lib/api"
import { BrandLogo } from "@/components/brand/BrandLogo"


const fieldVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.32, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
}


export function SignupForm({ className }: { className?: string }) {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")

    if (password !== confirmPassword) {
      setErrorMessage("Password confirmation does not match")
      return
    }

    if (!agreed) {
      setErrorMessage("You must accept the terms before continuing")
      return
    }

    setIsSubmitting(true)

    try {
      await registerUser({ name, email, password })
      navigate(`/verify-email-info?email=${encodeURIComponent(email.trim())}`, { replace: true })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Registration failed")
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass = cn(
    "h-12 border-2 border-ink bg-cream px-4 text-base shadow-brutal-sm",
    "placeholder:text-ink/30 focus-visible:ring-0 focus-visible:border-terracotta",
    "focus-visible:shadow-brutal-primary transition-all"
  )

  return (
    <form className={cn("flex flex-col gap-0", className)} onSubmit={handleSubmit}>
      <motion.div
        custom={0}
        variants={fieldVariants}
        initial="hidden"
        animate="visible"
        className="mb-7 flex flex-col items-center gap-3"
      >
        <BrandLogo size="lg" />
        <div className="text-center">
          <h1 className="font-serif text-3xl italic text-ink">Buat Akun</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mulai cek kualitas produk UMKM kamu
          </p>
        </div>
      </motion.div>

      <div className="flex flex-col gap-4">
        <motion.div custom={1} variants={fieldVariants} initial="hidden" animate="visible" className="flex flex-col gap-1.5">
          <Label htmlFor="name" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
            Nama Lengkap
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="Masukkan nama lengkap"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </motion.div>

        <motion.div custom={2} variants={fieldVariants} initial="hidden" animate="visible" className="flex flex-col gap-1.5">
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
            className={inputClass}
          />
        </motion.div>

        <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="visible" className="flex flex-col gap-1.5">
          <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Min. 8 karakter (huruf besar, kecil, angka)"
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn(inputClass, "pr-12")}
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

        <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="visible" className="flex flex-col gap-1.5">
          <Label htmlFor="confirm-password" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
            Konfirmasi Password
          </Label>
          <div className="relative">
            <Input
              id="confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Ulangi password"
              required
              minLength={8}
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={cn(inputClass, "pr-12")}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </motion.div>

        <motion.div custom={5} variants={fieldVariants} initial="hidden" animate="visible" className="flex items-start gap-3 pt-1">
          <Checkbox
            id="terms"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(Boolean(checked))}
            className="mt-0.5 border-2 border-ink data-[state=checked]:bg-terracotta data-[state=checked]:border-terracotta"
          />
          <label htmlFor="terms" className="text-sm leading-relaxed text-muted-foreground">
            Saya menyetujui{" "}
            <a href="#" className="font-semibold text-terracotta underline underline-offset-4">
              Syarat & Ketentuan
            </a>{" "}
            penggunaan data penelitian
          </label>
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

        <motion.div custom={6} variants={fieldVariants} initial="hidden" animate="visible">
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
            {isSubmitting ? "Mendaftar..." : "Daftar"}
          </motion.button>
        </motion.div>
      </div>

      <motion.p
        custom={7}
        variants={fieldVariants}
        initial="hidden"
        animate="visible"
        className="mt-6 text-center text-sm text-muted-foreground"
      >
        Sudah punya akun?{" "}
        <Link to="/login" className="font-semibold text-terracotta underline underline-offset-4">
          Masuk
        </Link>
      </motion.p>
    </form>
  )
}
