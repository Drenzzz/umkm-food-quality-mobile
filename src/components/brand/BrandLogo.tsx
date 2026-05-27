import { cn } from "@/lib/utils"

type BrandLogoProps = {
  size?: "sm" | "md" | "lg"
  className?: string
}

const sizes = {
  sm: { outer: "h-8 w-8", text: "text-base" },
  md: { outer: "h-12 w-12", text: "text-xl" },
  lg: { outer: "h-16 w-16", text: "text-3xl" },
}

export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  const s = sizes[size]

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center border-2 border-ink bg-terracotta",
        "shadow-brutal-sm select-none shrink-0",
        s.outer,
        className
      )}
    >
      <span
        className={cn(
          "font-serif italic font-normal text-cream leading-none",
          s.text
        )}
      >
        F
      </span>
      {/* Offset corner accent — neo-brutalist signature detail */}
      <span className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 bg-ink" />
    </div>
  )
}
