const LOW_MEMORY_GB = 4
const LOW_CORE_COUNT = 4
const SCROLL_IDLE_MS = 220

type NavigatorWithDeviceMemory = Navigator & {
  deviceMemory?: number
}

function isLowMemoryDevice() {
  const navigatorWithMemory = navigator as NavigatorWithDeviceMemory
  const deviceMemory = navigatorWithMemory.deviceMemory
  const hardwareConcurrency = navigator.hardwareConcurrency

  return (typeof deviceMemory === "number" && deviceMemory < LOW_MEMORY_GB)
    || (typeof hardwareConcurrency === "number" && hardwareConcurrency < LOW_CORE_COUNT)
}

export function initPerfMode() {
  if (typeof document === "undefined") return

  if (isLowMemoryDevice()) {
    document.body.classList.add("low-memory-device")
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.add("no-anim")
  }
}

export function attachScrollBoost() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => undefined
  }

  let idleTimer = window.setTimeout(() => undefined, 0)

  const onScroll = () => {
    document.body.classList.add("scroll-boost")
    window.clearTimeout(idleTimer)
    idleTimer = window.setTimeout(() => {
      document.body.classList.remove("scroll-boost")
    }, SCROLL_IDLE_MS)
  }

  window.addEventListener("scroll", onScroll, { passive: true })

  return () => {
    window.clearTimeout(idleTimer)
    window.removeEventListener("scroll", onScroll)
    document.body.classList.remove("scroll-boost")
  }
}
