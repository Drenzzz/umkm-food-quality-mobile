import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Camera, Image as ImageIcon, ScanSearch } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { fetchLatestHistory, detectProduct, type HistoryDetailResponse } from "@/lib/api"
import { getStoredToken } from "@/lib/auth"
import { getLatestDetection, setLatestDetection } from "@/lib/detect"


export default function DetectPage() {
  const navigate = useNavigate()
  const token = getStoredToken()
  const [imageUrl, setImageUrl] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [latestResult, setLatestResult] = useState<HistoryDetailResponse | null>(null)

  const loadLatestFromBackend = useCallback(async () => {
    if (!token) return
    try {
      const detail = await fetchLatestHistory(token)
      setLatestResult(detail)
      setLatestDetection(detail)
    } catch {
      const cached = getLatestDetection()
      if (cached) setLatestResult(cached)
    }
  }, [token])

  useEffect(() => {
    void loadLatestFromBackend()
  }, [loadLatestFromBackend])

  async function handleDetect() {
    if (!token) {
      setErrorMessage("Login required before detection")
      return
    }

    if (!imageUrl.trim()) {
      setErrorMessage("Image URL is required")
      return
    }

    setErrorMessage("")
    setIsSubmitting(true)

    try {
      const result = await detectProduct(token, { image_url: imageUrl.trim() })
      setLatestDetection(result)
      setLatestResult(result)
      navigate(`/app/result/${result.id}`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Detection failed")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8 px-1">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Halo, Wok!</h1>
        <p className="text-muted-foreground">Cek kualitas produkmu sekarang</p>
      </section>

      <section className="space-y-3">
        <Input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="Paste image URL here" className="bg-background" />

        {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}

        <Card className="overflow-hidden border-2">
          <CardContent className="flex min-h-72 flex-col items-center justify-center gap-5 p-6 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-xl border bg-muted/40">
              <Camera className="h-10 w-10 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-lg">Foto produk di sini</p>
              <p className="text-sm text-muted-foreground">Pastikan foto jelas dan produk terlihat penuh</p>
            </div>

            <div className="grid w-full grid-cols-2 gap-3">
              <Button type="button" variant="outline" className="gap-2" disabled>
                <Camera className="h-4 w-4" />
                Buka Kamera
              </Button>
              <Button type="button" variant="outline" className="gap-2" disabled>
                <ImageIcon className="h-4 w-4" />
                Pilih dari Galeri
              </Button>
            </div>

            <Button onClick={handleDetect} disabled={isSubmitting} className="w-full" size="lg">
              {isSubmitting ? "Deteksi Berjalan..." : "Deteksi Sekarang"}
            </Button>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">Deteksi Terakhir</h2>
        </div>

        <Card className="border-dashed border-2">
          <CardContent className="flex min-h-72 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border bg-muted/40">
              <ScanSearch className="h-7 w-7 text-muted-foreground" />
            </div>

            {latestResult ? (
              <>
                <div className="space-y-1">
                  <p className="font-semibold">{latestResult.label}</p>
                  <p className="text-sm text-muted-foreground">Confidence {latestResult.confidence_score}%</p>
                </div>
                <Button variant="outline" onClick={() => navigate(`/app/result/${latestResult.id}`)}>
                  Buka Hasil Terakhir
                </Button>
              </>
            ) : (
              <>
                <p className="text-muted-foreground">Belum ada riwayat deteksi</p>
                <Button variant="outline" onClick={handleDetect} disabled={isSubmitting || !imageUrl.trim()}>
                  Mulai Deteksi Pertama
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
