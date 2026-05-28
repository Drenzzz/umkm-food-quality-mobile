import { BookOpen, CircleUserRound, Clock3, Home, ScanSearch } from "lucide-react"
import type { ElementType } from "react"

export type DockNavItem = {
  path: string
  label: string
  icon: ElementType
  isFab?: boolean
}

export const DOCK_NAV_ITEMS: DockNavItem[] = [
  { path: "/app/home", label: "Home", icon: Home },
  { path: "/app/history", label: "Riwayat", icon: Clock3 },
  { path: "/app/detect", label: "Deteksi", icon: ScanSearch, isFab: true },
  { path: "/app/guide", label: "Panduan", icon: BookOpen },
  { path: "/app/profile", label: "Profil", icon: CircleUserRound },
]

export function getDockNavIndex(pathname: string) {
  return DOCK_NAV_ITEMS.findIndex((item) => pathname === item.path || pathname.startsWith(item.path + "/"))
}
