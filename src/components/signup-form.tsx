import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { registerUser } from "@/lib/api"

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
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
      navigate("/login", { replace: true })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Registration failed")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={handleSubmit} {...props}>
      {/* Logo */}
      <div className="flex justify-center">
        <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
          <span className="text-3xl font-bold text-foreground">F</span>
        </div>
      </div>

      {/* Title */}
      <div className="text-center">
        <h1 className="text-2xl font-bold">BUAT AKUN BARU</h1>
      </div>

      {/* Form Fields */}
      <div className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="name">Nama Lengkap</FieldLabel>
          <Input
            id="name"
            type="text"
            placeholder="Masukkan nama lengkap"
            required
            className="bg-background"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="nama@email.com"
            required
            className="bg-background"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            required
            className="bg-background"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="confirm-password">Konfirmasi Password</FieldLabel>
          <Input
            id="confirm-password"
            type="password"
            placeholder="••••••••"
            required
            className="bg-background"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </Field>

        {/* Terms & Conditions */}
        <div className="flex flex-row items-start gap-2 pt-2">
          <Checkbox
            id="terms"
            required
            className="mt-1"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(Boolean(checked))}
          />
          <label
            htmlFor="terms"
            className="text-sm text-muted-foreground leading-relaxed"
          >
            Saya menyetujui{" "}
            <a
              href="#"
              className="underline underline-offset-4 font-medium hover:text-primary"
            >
              Syarat & Ketentuan
            </a>{" "}
            yang berlaku
          </label>
        </div>

        {errorMessage ? (
          <p className="text-sm text-destructive">{errorMessage}</p>
        ) : null}

        {/* Submit Button */}
        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "DAFTAR..." : "DAFTAR"}
        </Button>
      </div>

      {/* Sign In Link */}
      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link
          to="/login"
          className="underline underline-offset-4 font-medium hover:text-primary"
        >
          Masuk
        </Link>
      </p>
    </form>
  )
}
