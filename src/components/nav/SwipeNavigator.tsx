import { useRef, type PointerEvent, type ReactNode } from "react"
import { Haptics, ImpactStyle } from "@capacitor/haptics"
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
  const pointerStateRef = useRef<{ x: number; time: number } | null>(null)

  const currentIndex = DOCK_NAV_ITEMS.findIndex((item) => item.path === location.pathname)

  async function navigateTo(index: number) {
    if (index < 0 || index >= DOCK_NAV_ITEMS.length) return

    const nextPath = DOCK_NAV_ITEMS[index]?.path
    if (!nextPath || nextPath === location.pathname) return

    await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined)
    navigate(nextPath)
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    pointerStateRef.current = {
      x: event.clientX,
      time: performance.now(),
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStateRef.current
    pointerStateRef.current = null

    if (!start || currentIndex === -1) return

    const elapsed = Math.max(performance.now() - start.time, 1)
    const offsetX = event.clientX - start.x
    const velocityX = (offsetX / elapsed) * 1000

    const shouldGoPrevious = offsetX > SWIPE_THRESHOLD || velocityX > SWIPE_VELOCITY_THRESHOLD
    const shouldGoNext = offsetX < -SWIPE_THRESHOLD || velocityX < -SWIPE_VELOCITY_THRESHOLD

    if (shouldGoPrevious) {
      void navigateTo(currentIndex - 1)
      return
    }

    if (shouldGoNext) {
      void navigateTo(currentIndex + 1)
    }
  }

  function handlePointerCancel() {
    pointerStateRef.current = null
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons === 0) {
      pointerStateRef.current = null
    }
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerLeave}
      className="min-h-0"
      style={{ touchAction: "pan-y" }}
    >
      {children}
    </div>
  )
}
