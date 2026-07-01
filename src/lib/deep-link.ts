import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { App } from "@capacitor/app"


function parseDeepLink(url: string): { path: string; params: URLSearchParams } | null {
  try {
    const cleaned = url.replace(/^foodqcheck:\/\//, "")
    const questionIdx = cleaned.indexOf("?")
    const pathPart = questionIdx >= 0 ? cleaned.substring(0, questionIdx) : cleaned
    const queryPart = questionIdx >= 0 ? cleaned.substring(questionIdx + 1) : ""
    return { path: `/${pathPart}`, params: new URLSearchParams(queryPart) }
  } catch {
    return null
  }
}

export function DeepLinkListener() {
  const navigate = useNavigate()

  useEffect(() => {
    let handle: ReturnType<typeof App.addListener>

    void App.getLaunchUrl().then((result) => {
      if (result?.url) {
        const parsed = parseDeepLink(result.url)
        if (parsed) {
          const token = parsed.params.get("token")
          if (token) {
            navigate(`${parsed.path}?token=${encodeURIComponent(token)}`, { replace: true })
          }
        }
      }
    })

    // eslint-disable-next-line prefer-const -- handle must be assigned after async init
    handle = App.addListener("appUrlOpen", (event) => {
      const parsed = parseDeepLink(event.url)
      if (parsed) {
        const token = parsed.params.get("token")
        if (token) {
          navigate(`${parsed.path}?token=${encodeURIComponent(token)}`, { replace: true })
        }
      }
    })

    return () => {
      void handle.then((h) => h.remove())
    }
  }, [navigate])

  return null
}
