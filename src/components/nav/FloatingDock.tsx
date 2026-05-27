import { Link, useLocation } from "react-router-dom"
import { Haptics, ImpactStyle } from "@capacitor/haptics"
import { AnimatePresence, motion } from "motion/react"
import { BookOpen, CircleUserRound, Clock3, Home, ScanSearch } from "lucide-react"

import { cn } from "@/lib/utils"


type NavItem = {
  path: string
  label: string
  icon: React.ElementType
  isFab?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { path: "/app/detect", label: "Home", icon: Home },
  { path: "/app/history", label: "Riwayat", icon: Clock3 },
  { path: "/app/detect", label: "Deteksi", icon: ScanSearch, isFab: true },
  { path: "/app/guide", label: "Panduan", icon: BookOpen },
  { path: "/app/profile", label: "Profil", icon: CircleUserRound },
]

function isPathActive(itemPath: string, currentPath: string, isFab?: boolean): boolean {
  if (isFab) return false
  if (itemPath === "/app/detect") {
    return currentPath === "/app/detect" || currentPath === "/app" || currentPath.startsWith("/app/result")
  }
  return currentPath === itemPath || currentPath.startsWith(itemPath + "/")
}

export default function FloatingDock() {
  const location = useLocation()

  function tapHaptic() {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined)
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex justify-center pb-safe px-4 pb-3">
      <nav className="relative flex w-full max-w-sm items-end justify-around rounded-2xl border-2 border-ink bg-cream px-2 py-2 shadow-brutal sm:max-w-md">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = isPathActive(item.path, location.pathname, item.isFab)

          if (item.isFab) {
            return (
              <Link
                key="fab"
                to={item.path}
                onClick={tapHaptic}
                className="relative -mt-6 flex flex-col items-center gap-1"
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-terracotta shadow-brutal"
                >
                  <Icon className="h-6 w-6 text-cream" strokeWidth={2} />
                </motion.div>
                <span className="text-[10px] font-medium text-ink/70">{item.label}</span>
              </Link>
            )
          }

          return (
            <Link
              key={item.path + item.label}
              to={item.path}
              onClick={tapHaptic}
              className="relative flex flex-col items-center gap-1 px-2 py-1"
            >
              <div className="relative flex h-8 w-8 items-center justify-center">
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="dock-active-bg"
                      className="absolute inset-0 rounded-md bg-ink"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    />
                  )}
                </AnimatePresence>
                <Icon
                  className={cn(
                    "relative z-10 h-4 w-4 transition-colors",
                    isActive ? "text-cream" : "text-ink/50"
                  )}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium transition-colors",
                  isActive ? "text-ink" : "text-ink/50"
                )}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
