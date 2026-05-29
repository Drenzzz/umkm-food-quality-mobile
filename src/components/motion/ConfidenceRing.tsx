import { useEffect, useRef } from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"

import { cn } from "@/lib/utils"


type ConfidenceRingProps = {
  value: number
  size?: number
  strokeWidth?: number
  variant?: "sage" | "terracotta" | "auto"
  className?: string
  valueClassName?: string
  decimals?: number
  animate?: boolean
}

export function ConfidenceRing({
  value,
  size = 160,
  strokeWidth = 10,
  variant = "auto",
  className,
  valueClassName,
  decimals = 1,
  animate: shouldAnimate = true,
}: ConfidenceRingProps) {
  const radius = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const useStaticRing = !shouldAnimate || size <= 56
  const progress = useMotionValue(0)
  const dashOffset = useTransform(progress, (v) => circumference - (v / 100) * circumference)

  useEffect(() => {
    if (!shouldAnimate) {
      progress.set(value)
      return
    }
    const controls = animate(progress, value, {
      duration: 1.4,
      ease: [0.34, 1.56, 0.64, 1],
    })
    return () => controls.stop()
  }, [value, shouldAnimate, progress])

  const resolvedVariant =
    variant === "auto" ? (value >= 50 ? "sage" : "terracotta") : variant

  const ringColor =
    resolvedVariant === "sage"
      ? "oklch(0.62 0.058 175)"
      : "oklch(0.52 0.148 32)"

  const cx = size / 2
  const cy = size / 2

  if (useStaticRing) {
    const strokeDashoffset = circumference - (Math.max(0, Math.min(100, value)) / 100) * circumference

    return (
      <div className={cn("relative inline-flex items-center justify-center", className)}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="oklch(0.88 0.018 68)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap="square"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn(
              "font-mono text-3xl font-bold leading-none",
              resolvedVariant === "sage" ? "text-sage" : "text-terracotta",
              valueClassName
            )}
          >
            {value.toFixed(decimals)}%
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="oklch(0.88 0.018 68)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="square"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: dashOffset }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <CountUpNumber
          value={value}
          decimals={decimals}
          className={cn(
            "font-mono text-3xl font-bold leading-none",
            resolvedVariant === "sage" ? "text-sage" : "text-terracotta",
            valueClassName
          )}
          suffix="%"
        />
      </div>
    </div>
  )
}


type CountUpNumberProps = {
  value: number
  suffix?: string
  prefix?: string
  decimals?: number
  duration?: number
  className?: string
}

export function CountUpNumber({
  value,
  suffix = "",
  prefix = "",
  decimals = 1,
  duration = 1.2,
  className,
}: CountUpNumberProps) {
  const motionValue = useMotionValue(0)
  const displayRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration,
      ease: [0.34, 1.56, 0.64, 1],
      onUpdate: (latest) => {
        if (displayRef.current) {
          displayRef.current.textContent =
            prefix + latest.toFixed(decimals) + suffix
        }
      },
    })
    return () => controls.stop()
  }, [value, duration, decimals, prefix, suffix, motionValue])

  return (
    <span ref={displayRef} className={className}>
      {prefix}0{suffix}
    </span>
  )
}
