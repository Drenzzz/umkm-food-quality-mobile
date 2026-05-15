import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function LoginForm({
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
        <h1 className="text-2xl font-bold">Masuk ke Akun</h1>
      </div>

      {/* Form Fields */}
      <div className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="email@example.com"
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

        {/* Submit Button */}
        <Button type="submit" className="w-full" size="lg">
          MASUK
        </Button>
      </div>

      {/* Sign Up Link */}
      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <a
          href="/register"
          className="underline underline-offset-4 font-medium hover:text-primary"
        >
          Daftar
        </a>
      </p>
    </form>
  )
}
