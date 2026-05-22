import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchHistoryDetail, fetchLatestHistory, type HistoryDetailResponse } from "@/lib/api"
import { getStoredToken } from "@/lib/auth"


export default function ResultPage() {
  const navigate = useNavigate()
  const { detectionId } = useParams()
  const token = getStoredToken()
  const [result, setResult] = useState<HistoryDetailResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadResult() {
      if (!detectionId) {
        if (isMounted) {
          setErrorMessage("Detection ID is missing")
          setIsLoading(false)
        }
        return
      }

      if (!token) {
        if (isMounted) {
          setErrorMessage("Login required before reading detection detail")
          setIsLoading(false)
        }
        return
      }

      try {
        const detail = detectionId === "latest"
          ? await fetchLatestHistory(token)
          : await fetchHistoryDetail(token, detectionId)

        if (isMounted) {
          setResult(detail)
          setErrorMessage("")
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error instanceof Error ? error.message : "Result data was not found")
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadResult()

    return () => {
      isMounted = false
    }
  }, [detectionId, token])

  if (isLoading) {
    return (
      <div className="space-y-4 px-1">
        <h1 className="text-2xl font-bold tracking-tight">Hasil Deteksi</h1>
        <p className="text-sm text-muted-foreground">Memuat hasil deteksi...</p>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="space-y-4 px-1">
        <h1 className="text-2xl font-bold tracking-tight">Hasil Deteksi</h1>
        <p className="text-sm text-muted-foreground">{errorMessage || "Data hasil tidak ditemukan di perangkat ini."}</p>
        <Button onClick={() => navigate("/app/detect")}>Kembali ke Detect</Button>
      </div>
    )
  }

  return (
    <div className="space-y-5 px-1">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Hasil Deteksi</h1>
        <p className="text-sm text-muted-foreground">Ringkasan hasil model aktif backend.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-3">
            <span>{result.label}</span>
            <Badge>{result.label_key}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="space-y-2">
            <p><span className="font-medium">Confidence:</span> {result.confidence_score}%</p>
            <p><span className="font-medium">Raw score:</span> {result.raw_score}</p>
            <p><span className="font-medium">Threshold:</span> {result.threshold_used}</p>
            <p><span className="font-medium">Model version:</span> {result.model_version}</p>
          </div>

          <div className="space-y-2">
            <p className="font-medium">Explanation</p>
            <p className="text-muted-foreground">{result.explanation}</p>
          </div>

          <div className="space-y-2">
            <p className="font-medium">Image URL</p>
            <p className="break-all text-muted-foreground">{result.image_url}</p>
          </div>

          <Button className="w-full" onClick={() => navigate("/app/history")}>Lihat Riwayat</Button>
        </CardContent>
      </Card>
    </div>
  )
}
