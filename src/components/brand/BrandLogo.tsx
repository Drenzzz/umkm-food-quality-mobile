import { cn } from "@/lib/utils"
import logoSrc from "@/assets/logo.webp"

type BrandLogoProps = {
  size?: "sm" | "md" | "lg"
  className?: string
}

const sizes = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-16 w-16",
}

export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center border-2 border-ink",
        "shadow-brutal-sm select-none shrink-0 overflow-hidden",
        sizes[size],
        className
      )}
    >
      <img
        src={logoSrc}
        alt="FoodQCheck"
        className="h-full w-full object-cover"
        draggable={false}
      />
      <span className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 bg-ink" />
    </div>
  )
}
