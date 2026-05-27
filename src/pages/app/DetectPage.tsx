import { useCallback, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Camera, Image as ImageIcon, ArrowRight, Sparkles } from "lucide-react"
import { Camera as CapCamera, CameraResultType, CameraSource } from "@capacitor/camera"
import { motion, AnimatePresence, type Variants } from "framer-motion"

import { ErrorBanner } from "@/components/error-banner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { fetchLatestHistory, detectProduct, type HistoryDetailResponse } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { getLatestDetection, setLatestDetection } from "@/lib/detect"
import { uploadImageToCloudinary, base64ToBlob, CloudinaryUploadError } from "@/lib/cloudinary"
import { ConfidenceRing } from "@/components/motion/ConfidenceRing"
import { ScannerOverlay } from "@/components/motion/ScannerOverlay"


type DetectStep = "idle" | "uploading" | "detecting"

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
}


export default function DetectPage() {
  const navigate = useNavigate()
  const { token, user } = useAuth()
  const [imageUrl, setImageUrl] = useState("")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [step, setStep] = useState<DetectStep>("idle")
  const [latestResult, setLatestResult] = useState<HistoryDetailResponse | null>(null)
  const [showScanner, setShowScanner] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const firstName = user?.name?.split(" ")[0] ?? "Warga"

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
      setShowScanner(false)

      setStep("uploading")
      const uploadedUrl = await uploadImageToCloudinary(blob)
      setImageUrl(uploadedUrl)
      setStep("idle")
    } catch (error) {
      setStep("idle")
      if (error instanceof CloudinaryUploadError) {
        setErrorMessage(error.message)
      } else if (error instanceof Error && error.message.toLowerCase().includes("cancel")) {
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
  const stepLabel = step === "uploading" ? "Mengunggah..." : step === "detecting" ? "Menganalisis..." : "Deteksi Sekarang"

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--color-cream)]">
      <AnimatePresence>
        {showScanner && <ScannerOverlay />}
      </AnimatePresence>

      <div className="relative z-10 space-y-7 pb-32">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="space-y-2"
        >
          <motion.div variants={fadeUp} className="flex items-center gap-2">
            <span className="inline-block h-1 w-8 bg-[var(--color-terracotta)]" />
            <span className="text-xs font-medium uppercase tracking-widest text-[var(--color-terracotta)]">
              Deteksi Kualitas
            </span>
          </motion.div>

          <motion.h1 variants={fadeUp} className="font-serif text-5xl leading-tight text-[var(--color-ink)]">
            Halo, {firstName}
          </motion.h1>

          <motion.p variants={fadeUp} className="text-base text-[var(--color-ink)] opacity-60">
            Yuk, cek kualitas produk kering UMKM-mu hari ini
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp}>
            <Card className="relative overflow-hidden rounded-[2rem] border-2 border-[var(--color-ink)] bg-white py-0 shadow-brutal-sm">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-[var(--color-terracotta)]" />

              <CardContent className="relative flex flex-col items-center gap-5 p-6 pt-8">
                <div className="relative mx-auto h-56 w-full max-w-72">
                  {previewUrl ? (
                    <div className="relative w-full h-full overflow-hidden rounded-xl border-2 border-[var(--color-ink)]">
                      <img
                        src={previewUrl}
                        alt="Selected product"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-[var(--color-ink)] opacity-0 hover:opacity-10 transition-opacity" />
                    </div>
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center rounded-2xl border-2 border-dashed border-[var(--color-ink)] bg-[var(--color-cream)]">
                      <div className="flex flex-col items-center gap-3 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[var(--color-ink)] bg-white shadow-brutal-xs">
                          <Camera className="h-7 w-7 text-[var(--color-ink)]" />
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--color-ink)]">Foto produk di sini</p>
                          <p className="text-xs text-[var(--color-ink)] opacity-50 mt-0.5">Pastikan foto jelas & produk terlihat penuh</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {previewUrl && (
                    <button
                      onClick={() => { setPreviewUrl(null); setImageUrl("") }}
                      className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[var(--color-ink)] bg-white shadow-brutal-xs text-[var(--color-ink)] text-sm font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className="grid w-full grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 gap-2 rounded-2xl border-2 border-[var(--color-ink)] bg-white text-[var(--color-ink)] shadow-brutal-xs transition-all hover:bg-[var(--color-cream)] hover:shadow-none"
                    disabled={isSubmitting}
                    onClick={() => { setShowScanner(true); pickImageFromSource(CameraSource.Camera) }}
                  >
                    <Camera className="h-4 w-4" />
                    Kamera
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 gap-2 rounded-2xl border-2 border-[var(--color-ink)] bg-white text-[var(--color-ink)] shadow-brutal-xs transition-all hover:bg-[var(--color-cream)] hover:shadow-none"
                    disabled={isSubmitting}
                    onClick={() => pickImageFromSource(CameraSource.Photos)}
                  >
                    <ImageIcon className="h-4 w-4" />
                    Galeri
                  </Button>
                </div>

                {errorMessage ? (
                  <ErrorBanner message={errorMessage} />
                ) : null}

                <Button
                  onClick={handleDetect}
                  disabled={isSubmitting || !imageUrl.trim()}
                  className="h-14 w-full gap-2 rounded-2xl border-2 border-[var(--color-ink)] bg-[var(--color-terracotta)] text-base font-semibold text-white shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
                >
                  {isSubmitting ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="h-4 w-4 rounded-full border-2 border-white border-t-transparent"
                      />
                      {stepLabel}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {stepLabel}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp} className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[var(--color-ink)]">Deteksi Terakhir</h2>
          </motion.div>

          <motion.div variants={fadeUp}>
            {latestResult ? (
              <Card
                className="relative mt-3 cursor-pointer overflow-hidden rounded-[1.75rem] border-2 border-[var(--color-ink)] bg-white py-0 shadow-brutal-sm"
                onClick={() => navigate(`/app/result/${latestResult.id}`)}
              >
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-[var(--color-sage)]" />
                <CardContent className="flex flex-row items-center gap-4 p-4 pt-5">
                  <ConfidenceRing
                    value={latestResult.confidence_score}
                    size={58}
                    strokeWidth={5}
                    className="shrink-0"
                    valueClassName="text-sm"
                    decimals={0}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-lg text-[var(--color-ink)] leading-tight truncate">
                      {latestResult.label}
                    </p>
                    <p className="text-sm text-[var(--color-ink)] opacity-50 mt-0.5">
                      {new Date(latestResult.created_at).toLocaleDateString("id-ID", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[var(--color-ink)] bg-[var(--color-cream)] shrink-0 shadow-brutal-xs">
                    <ArrowRight className="h-4 w-4 text-[var(--color-ink)]" />
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="mt-3 overflow-hidden border-2 border-dashed border-[var(--color-ink)] bg-[var(--color-cream)]">
                <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-dashed border-[var(--color-ink)] bg-white">
                    <Sparkles className="h-6 w-6 text-[var(--color-ink)] opacity-40" />
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Belum ada deteksi</p>
                    <p className="text-sm text-[var(--color-ink)] opacity-50 mt-1">Mulai deteksi pertamamu sekarang</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </motion.div>
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" />
    </div>
  )
}
