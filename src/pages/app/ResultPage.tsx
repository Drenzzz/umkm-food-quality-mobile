import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Image as ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { fetchHistoryDetail, fetchLatestHistory, type HistoryDetailResponse } from "@/lib/api"
import { getStoredToken } from "@/lib/auth"
import { cn } from "@/lib/utils"


function getLabelVariant(labelKey: string): "default" | "destructive" {
  return labelKey === "layak_jual" ? "default" : "destructive"
}


function getExplanationText(result: HistoryDetailResponse): string {
  if (result.label_key === "layak_jual") {
    return "Produk terdeteksi memenuhi indikator visual kelayakan. Warna, bentuk, dan kondisi permukaan terlihat wajar."
  }

  return "Produk terdeteksi memiliki indikasi cacat visual. Warna, bentuk, atau kondisi permukaan tidak terlihat normal."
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

  const isNotSellable = result.label_key === "tidak_layak_jual"

  return (
    <div className="space-y-5 px-1 pb-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Hasil Deteksi</h1>
        <p className="text-sm text-muted-foreground">Hasil analisis kualitas produk.</p>
      </div>

      <Card className="overflow-hidden rounded-xl border border-border shadow-none">
        <div className="relative flex h-64 w-full items-center justify-center bg-muted">
          <img
            src={result.image_url}
            alt={result.label}
            className="absolute inset-0 h-full w-full object-cover"
            onError={() => setIsImageBroken(true)}
          />
          {isImageBroken ? <ImageIcon className="h-12 w-12 text-muted-foreground" /> : null}
        </div>

        <CardContent className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight">{result.label}</h2>
            <Badge variant={getLabelVariant(result.label_key)} className="h-7 px-3 text-sm">
              {result.confidence_score}%
            </Badge>
          </div>

          <p className={cn("text-sm", isNotSellable ? "text-destructive" : "text-muted-foreground")}>
            {getExplanationText(result)}
          </p>

          <Button className="w-full" onClick={() => navigate("/app/history")}>Lihat Riwayat</Button>
        </CardContent>
      </Card>
    </div>
  )
}
