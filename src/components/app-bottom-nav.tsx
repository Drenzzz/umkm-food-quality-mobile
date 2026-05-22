import { Link, useLocation } from "react-router-dom"
import { BookOpen, Clock3, Home, ScanSearch } from "lucide-react"

import { cn } from "@/lib/utils"


const navItems = [
  {
    path: "/app/detect",
    label: "Home",
    icon: Home,
  },
  {
    path: "/app/result/latest",
    label: "Deteksi",
    icon: ScanSearch,
  },
  {
    path: "/app/history",
    label: "Riwayat",
    icon: Clock3,
  },
  {
    path: "/app/profile",
    label: "Panduan",
    icon: BookOpen,
  },
]


export default function AppBottomNav() {
  const location = useLocation()

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-md items-center justify-around px-3 py-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path || (item.path === "/app/detect" && location.pathname === "/app")

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex min-w-16 flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-medium transition-colors",
                isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
