import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  return (
    <form className={cn("flex flex-col gap-6", className)} {...props}>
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
          />
        </Field>

        {/* Terms & Conditions */}
        <div className="flex flex-row items-start gap-2 pt-2">
          <Checkbox id="terms" required className="mt-1" />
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

        {/* Submit Button */}
        <Button type="submit" className="w-full" size="lg">
          DAFTAR
        </Button>
      </div>

      {/* Sign In Link */}
      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <a
          href="/login"
          className="underline underline-offset-4 font-medium hover:text-primary"
        >
          Masuk
        </a>
      </p>
    </form>
  )
}
