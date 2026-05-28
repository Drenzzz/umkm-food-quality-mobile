import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowLeft, Eye, EyeOff, Save } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateProfile } from "@/lib/api"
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


export default function EditProfilePage() {
  const navigate = useNavigate()
  const { token, user, refreshUser } = useAuth()
  const { showToast } = useToast()
  const [name, setName] = useState(user?.name ?? "")
  const [email, setEmail] = useState(user?.email ?? "")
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

    setIsSubmitting(true)

    try {
      const updatedUser = await updateProfile(token, {
        name: name.trim(),
        email: email.trim(),
        current_password: currentPassword,
      })
      await refreshUser(updatedUser)
      showToast({ type: "success", message: "Profile updated successfully" })
      navigate("/app/profile", { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Profile update failed"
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
            <span className="h-1 w-8 bg-terracotta" />
            <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">Account Settings</span>
          </div>
          <h1 className="font-serif text-5xl leading-none text-ink">Edit Profile</h1>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Update your account details after confirming your current password.
          </p>
        </div>
      </motion.section>

      <motion.section custom={1} variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="absolute inset-x-0 top-0 h-2 bg-sage" />
          <CardContent className="p-6 pt-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="profile-name" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
                  Full Name
                </Label>
                <Input
                  id="profile-name"
                  type="text"
                  minLength={2}
                  maxLength={100}
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-email" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
                  Email
                </Label>
                <Input
                  id="profile-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-current-password" className="text-xs font-semibold uppercase tracking-widest text-ink/60">
                  Current Password
                </Label>
                <div className="relative">
                  <Input
                    id="profile-current-password"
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
                className="h-12 w-full rounded-2xl border-2 border-ink bg-terracotta text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.section>
    </motion.div>
  )
}
