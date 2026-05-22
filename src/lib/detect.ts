import type { DetectResponse } from "@/lib/api"


export const LATEST_DETECTION_STORAGE_KEY = "latest_detection"


export function setLatestDetection(result: DetectResponse): void {
  window.localStorage.setItem(LATEST_DETECTION_STORAGE_KEY, JSON.stringify(result))
}


export function getLatestDetection(): DetectResponse | null {
  const raw = window.localStorage.getItem(LATEST_DETECTION_STORAGE_KEY)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as DetectResponse
  } catch {
    window.localStorage.removeItem(LATEST_DETECTION_STORAGE_KEY)
    return null
  }
}


export function clearLatestDetection(): void {
  window.localStorage.removeItem(LATEST_DETECTION_STORAGE_KEY)
}
