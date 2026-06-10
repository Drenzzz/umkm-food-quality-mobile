import { m } from "motion/react"
import { cn } from "@/lib/utils"


type ScannerOverlayProps = {
  active?: boolean
  className?: string
}

export function ScannerOverlay({ active = true, className }: ScannerOverlayProps) {
  if (!active) return null

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {/* Corner brackets — neo-brutalist scan frame */}
      <span className="absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-terracotta" />
      <span className="absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-terracotta" />
      <span className="absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-terracotta" />
      <span className="absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-terracotta" />

      {/* Sweep line */}
      <m.div
        className="gpu-layer absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-terracotta to-transparent"
        initial={{ top: "0%" }}
        animate={{ top: ["0%", "100%", "0%"] }}
        transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity }}
      />

      {/* Dim overlay */}
      <div className="absolute inset-0 bg-ink/20" />
    </div>
  )
}
