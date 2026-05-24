import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Image as ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchHistoryDetail, fetchLatestHistory, type HistoryDetailResponse } from "@/lib/api"
import { getStoredToken } from "@/lib/auth"


function formatMetadataValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(6)
}


function getConfidenceDescription(result: HistoryDetailResponse): string {
  return `This score shows confidence for the predicted label '${result.label_key}', not a general product quality percentage.`
}


function getThresholdDescription(result: HistoryDetailResponse): string {
  if (result.label_key === "tidak_layak_jual") {
    return `The result becomes '${result.label_key}' when raw score is equal to or above the active threshold.`
  }

  return `The result stays '${result.label_key}' when raw score is below the active threshold.`
}


export default function ResultPage() {
  const navigate = useNavigate()
  const { detectionId } = useParams()
  const token = getStoredToken()
  const [result, setResult] = useState<HistoryDetailResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isImageBroken, setIsImageBroken] = useState(false)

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
          setIsImageBroken(false)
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
        <p className="text-sm text-muted-foreground">Ringkasan hasil inferensi dari model aktif backend.</p>
      </div>

      <Card className="rounded-xl border border-border py-0 shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-3">
            <span>{result.label}</span>
            <Badge>{result.label_key}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6 pt-0 text-sm">
          <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-xl bg-muted">
            <img
              src={result.image_url}
              alt={result.label}
              className="absolute inset-0 h-full w-full object-cover"
              onError={() => setIsImageBroken(true)}
            />
            {isImageBroken ? <ImageIcon className="h-10 w-10 text-muted-foreground" /> : null}
          </div>

          <div>
            <p className="text-4xl font-bold tracking-tight">{result.confidence_score}%</p>
            <p className="text-sm text-muted-foreground">Confidence for predicted label</p>
            <p className="mt-1 text-xs text-muted-foreground">{getConfidenceDescription(result)}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Card className="rounded-xl border border-border py-0 shadow-none">
              <CardContent className="space-y-1 p-4">
                <p className="text-xs text-muted-foreground">Raw Score</p>
                <p className="text-sm font-medium">{formatMetadataValue(result.raw_score)}</p>
              </CardContent>
            </Card>
            <Card className="rounded-xl border border-border py-0 shadow-none">
              <CardContent className="space-y-1 p-4">
                <p className="text-xs text-muted-foreground">Threshold</p>
                <p className="text-sm font-medium">{formatMetadataValue(result.threshold_used)}</p>
                <p className="text-xs text-muted-foreground">{getThresholdDescription(result)}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-xl border border-border py-0 shadow-none">
            <CardContent className="space-y-2 p-4">
              <p className="text-xs text-muted-foreground">Model Version</p>
              <p className="break-words text-sm font-medium">{result.model_version}</p>
              <p className="text-xs text-muted-foreground">This result is generated by the currently active backend baseline model.</p>
            </CardContent>
          </Card>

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
