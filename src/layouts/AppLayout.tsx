import { Outlet, Link } from "react-router-dom"

import { BrandLogo } from "@/components/brand/BrandLogo"
import { PageTransition } from "@/components/motion/PageTransition"
import FloatingDock from "@/components/nav/FloatingDock"
import SwipeNavigator from "@/components/nav/SwipeNavigator"
import { useAuth } from "@/lib/auth-context"


export default function AppLayout() {
  const { isAdmin } = useAuth()

  return (
    <div className="min-h-screen bg-background paper-texture">
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-cream pt-safe">
        <div className="mx-auto flex max-w-md items-center justify-between px-5 py-3 sm:max-w-lg md:max-w-2xl">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="font-serif text-base italic text-ink">FoodQCheck</span>
          </div>

          {isAdmin ? (
            <Link
              to="/admin/dashboard"
              className="border-2 border-ink bg-terracotta px-3 py-1 text-xs font-medium text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Admin
            </Link>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-6 pb-36 sm:max-w-lg md:max-w-2xl">
        <SwipeNavigator>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </SwipeNavigator>
      </main>

      <FloatingDock />
    </div>
  )
}
