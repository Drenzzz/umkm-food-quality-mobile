import { useRef, type PointerEvent, type ReactNode } from "react"
import { Haptics, ImpactStyle } from "@capacitor/haptics"
import { useLocation, useNavigate } from "react-router-dom"

import { DOCK_NAV_ITEMS } from "@/lib/dock-navigation"

const SWIPE_THRESHOLD = 80
const SWIPE_VELOCITY_THRESHOLD = 500
const VERTICAL_CANCEL_THRESHOLD = 36

type SwipeNavigatorProps = {
  children: ReactNode
}

type PointerState = {
  pointerId: number
  startX: number
  startY: number
  lastX: number
  lastY: number
  startTime: number
}

export default function SwipeNavigator({ children }: SwipeNavigatorProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const pointerStateRef = useRef<PointerState | null>(null)

  const currentIndex = DOCK_NAV_ITEMS.findIndex((item) => item.path === location.pathname)

  async function navigateTo(index: number) {
    if (index < 0 || index >= DOCK_NAV_ITEMS.length) return

    const nextPath = DOCK_NAV_ITEMS[index]?.path
    if (!nextPath || nextPath === location.pathname) return

    await Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined)
    navigate(nextPath)
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return

    event.currentTarget.setPointerCapture(event.pointerId)
    pointerStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      startTime: performance.now(),
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStateRef.current
    if (!start || start.pointerId !== event.pointerId) return

    start.lastX = event.clientX
    start.lastY = event.clientY

    const deltaX = Math.abs(start.lastX - start.startX)
    const deltaY = Math.abs(start.lastY - start.startY)
    if (deltaY > VERTICAL_CANCEL_THRESHOLD && deltaY > deltaX) {
      pointerStateRef.current = null
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function commitSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStateRef.current
    pointerStateRef.current = null

    if (!start || currentIndex === -1) return

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    const elapsed = Math.max(performance.now() - start.startTime, 1)
    const finalX = event.clientX || start.lastX
    const finalY = event.clientY || start.lastY
    const offsetX = finalX - start.startX
    const offsetY = Math.abs(finalY - start.startY)
    const velocityX = (offsetX / elapsed) * 1000

    if (offsetY > VERTICAL_CANCEL_THRESHOLD && offsetY > Math.abs(offsetX)) {
      return
    }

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

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    commitSwipe(event)
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    pointerStateRef.current = null
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStateRef.current
    if (!start || start.pointerId !== event.pointerId) return

    start.lastX = event.clientX
    start.lastY = event.clientY

    if (event.buttons === 0) {
      commitSwipe(event)
    }
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerLeave}
      className="min-h-0"
      style={{ touchAction: "pan-y pinch-zoom" }}
    >
      {children}
    </div>
  )
}
