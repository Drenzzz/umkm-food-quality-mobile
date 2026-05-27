import { useCallback, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Camera, Image as ImageIcon, ScanSearch } from "lucide-react"
import { Camera as CapCamera, CameraResultType, CameraSource } from "@capacitor/camera"

import { ErrorBanner } from "@/components/error-banner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { fetchLatestHistory, detectProduct, type HistoryDetailResponse } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { getLatestDetection, setLatestDetection } from "@/lib/detect"
import { uploadImageToCloudinary, base64ToBlob, CloudinaryUploadError } from "@/lib/cloudinary"


type DetectStep = "idle" | "uploading" | "detecting"


export default function DetectPage() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const [imageUrl, setImageUrl] = useState("")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [step, setStep] = useState<DetectStep>("idle")
  const [latestResult, setLatestResult] = useState<HistoryDetailResponse | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  async function pickImageFromSource(source: CameraSource) {
    setErrorMessage("")
    try {
      const photo = await CapCamera.getPhoto({
        source,
        resultType: CameraResultType.Base64,
        quality: 85,
        allowEditing: false,
      })

      if (!photo.base64String) {
        setErrorMessage("Failed to read image data")
        return
      }

      const mimeType = photo.format === "png" ? "image/png" : "image/jpeg"
      const blob = base64ToBlob(photo.base64String, mimeType)
      const localPreview = URL.createObjectURL(blob)
      setPreviewUrl(localPreview)
      setImageUrl("")

      setStep("uploading")
      const uploadedUrl = await uploadImageToCloudinary(blob)
      setImageUrl(uploadedUrl)
      setStep("idle")
    } catch (error) {
      setStep("idle")
      if (error instanceof CloudinaryUploadError) {
        setErrorMessage(error.message)
      } else if (error instanceof Error && error.message.toLowerCase().includes("cancel")) {
        // User dismissed the picker — not an error worth showing.
      } else {
        setErrorMessage(error instanceof Error ? error.message : "Failed to pick image")
      }
    }
  }

  async function handleDetect() {
    if (!token) {
      setErrorMessage("Login required before detection")
      return
    }

    const urlToDetect = imageUrl.trim()
    if (!urlToDetect) {
      setErrorMessage("Please select an image or paste an image URL first")
      return
    }

    setErrorMessage("")
    setStep("detecting")

    try {
      const result = await detectProduct(token, { image_url: urlToDetect })
      setLatestDetection(result)
      setLatestResult(result)
      navigate(`/app/result/${result.id}`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Detection failed")
    } finally {
      setStep("idle")
    }
  }

  const isSubmitting = step !== "idle"
  const stepLabel = step === "uploading" ? "Mengunggah foto..." : step === "detecting" ? "Deteksi berjalan..." : "Deteksi Sekarang"

  return (
    <div className="space-y-8 px-1">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Halo, Wok!</h1>
        <p className="text-muted-foreground">Cek kualitas produkmu sekarang</p>
      </section>

      <section className="space-y-3">
        <Input
          value={imageUrl}
          onChange={(event) => {
            setImageUrl(event.target.value)
            setPreviewUrl(null)
          }}
          placeholder="Paste image URL here (or use camera below)"
          className="bg-background"
        />

        {errorMessage ? <ErrorBanner message={errorMessage} /> : null}

        <Card className="overflow-hidden border-2">
          <CardContent className="flex min-h-72 flex-col items-center justify-center gap-5 p-6 text-center">
            {previewUrl ? (
              <div className="relative h-40 w-full overflow-hidden rounded-xl border bg-muted">
                <img
                  src={previewUrl}
                  alt="Selected product"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-xl border bg-muted/40">
                <Camera className="h-10 w-10 text-muted-foreground" />
              </div>
            )}

            <div className="space-y-1">
              <p className="font-semibold text-lg">Foto produk di sini</p>
              <p className="text-sm text-muted-foreground">Pastikan foto jelas dan produk terlihat penuh</p>
            </div>

            <div className="grid w-full grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                disabled={isSubmitting}
                onClick={() => pickImageFromSource(CameraSource.Camera)}
              >
                <Camera className="h-4 w-4" />
                Buka Kamera
              </Button>
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                disabled={isSubmitting}
                onClick={() => pickImageFromSource(CameraSource.Photos)}
              >
                <ImageIcon className="h-4 w-4" />
                Pilih dari Galeri
              </Button>
            </div>

            <Button onClick={handleDetect} disabled={isSubmitting} className="w-full" size="lg">
              {stepLabel}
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

      {/* Hidden file input kept as fallback for web browser testing */}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" />
    </div>
  )
}
