import { SignupForm } from "@/components/signup-form"

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen bg-cream paper-texture flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <SignupForm />
      </div>

      {/* Bottom decorative strip */}
      <div className="fixed bottom-0 inset-x-0 h-1.5 bg-terracotta" />
    </div>
  )
}
