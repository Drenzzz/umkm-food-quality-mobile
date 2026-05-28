import type { ReactNode } from "react"
import { Haptics, ImpactStyle } from "@capacitor/haptics"
import { motion } from "motion/react"
import { useLocation, useNavigate } from "react-router-dom"

import { DOCK_NAV_ITEMS } from "@/lib/dock-navigation"

const SWIPE_THRESHOLD = 80
const SWIPE_VELOCITY_THRESHOLD = 500

type SwipeNavigatorProps = {
  children: ReactNode
}

export default function SwipeNavigator({ children }: SwipeNavigatorProps) {
  const location = useLocation()
  const navigate = useNavigate()

  const currentIndex = DOCK_NAV_ITEMS.findIndex((item) => item.path === location.pathname)

  async function navigateTo(index: number) {
    if (index < 0 || index >= DOCK_NAV_ITEMS.length) return

    const nextPath = DOCK_NAV_ITEMS[index]?.path
    if (!nextPath || nextPath === location.pathname) return

    await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined)
    navigate(nextPath)
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: { offset: { x: number }; velocity: { x: number } }) {
    if (currentIndex === -1) return

    const shouldGoPrevious = info.offset.x > SWIPE_THRESHOLD || info.velocity.x > SWIPE_VELOCITY_THRESHOLD
    const shouldGoNext = info.offset.x < -SWIPE_THRESHOLD || info.velocity.x < -SWIPE_VELOCITY_THRESHOLD

    if (shouldGoPrevious) {
      void navigateTo(currentIndex - 1)
      return
    }

    if (shouldGoNext) {
      void navigateTo(currentIndex + 1)
    }
  }

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.12}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      className="min-h-0"
      style={{ touchAction: "pan-y" }}
    >
      {children}
    </motion.div>
  )
}
