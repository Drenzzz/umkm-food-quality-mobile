import { useEffect, useState } from "react"
import { Network } from "@capacitor/network"

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    let cancelled = false

    Network.getStatus().then((status) => {
      if (!cancelled) setIsOnline(status.connected)
    })

    const handler = Network.addListener("networkStatusChange", (status) => {
      if (!cancelled) setIsOnline(status.connected)
    })

    return () => {
      cancelled = true
      handler.then((h) => h.remove())
    }
  }, [])

  return isOnline
}
