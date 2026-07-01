import { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Camera, CheckCircle2, Image as ImageIcon, RefreshCw, Sparkles } from "lucide-react"
import { Camera as CapCamera, CameraResultType, CameraSource } from "@capacitor/camera"
import { AnimatePresence, m, type Variants } from "motion/react"

import { ErrorBanner } from "@/components/error-banner"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScannerOverlay } from "@/components/motion/ScannerOverlay"
import { detectProduct } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { setLatestDetection } from "@/lib/detect"
import { uploadImageToCloudinary, base64ToBlob, CloudinaryUploadError } from "@/lib/cloudinary"
import { useNetworkStatus } from "@/lib/use-network-status"
import { cn } from "@/lib/utils"


type DetectStep = "idle" | "uploading" | "detecting"

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const } },
}

const workflowSteps = ["Photo", "Analysis", "Result"]
const photoTips = ["Bright light", "Centered product", "Plain background"]


export default function DetectPage() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const isOnline = useNetworkStatus()
  const [imageUrl, setImageUrl] = useState("")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [step, setStep] = useState<DetectStep>("idle")
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function pickImageFromSource(source: CameraSource) {
    setErrorMessage("")
    try {
      const photo = await CapCamera.getPhoto({
        source,
        resultType: CameraResultType.Base64,
        quality: 85,
        width: 1280,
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
        return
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
      setErrorMessage("Select an image before starting analysis")
      return
    }

    setErrorMessage("")
    setStep("detecting")

    try {
      const result = await detectProduct(token, { image_url: urlToDetect })
      setLatestDetection(result)
      navigate(`/app/result/${result.id}`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Detection failed")
    } finally {
      setStep("idle")
    }
  }

  function clearSelectedImage() {
    setPreviewUrl(null)
    setImageUrl("")
    setErrorMessage("")
  }

  const isSubmitting = step !== "idle"
  const isReady = Boolean(imageUrl.trim())
  const activeStepIndex = step === "detecting" ? 1 : isReady ? 0 : 0
  const ctaLabel = step === "uploading" ? "Uploading Image" : step === "detecting" ? "Analyzing Product" : "Analyze Product"

  return (
    <div className="relative">
      <m.div
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.05 } }
        }}
        className="space-y-6"
      >
        <m.section variants={fadeUp} className="space-y-3">
          <button
            type="button"
            onClick={() => navigate("/app/home")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink/70 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </button>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-1 w-8 bg-terracotta" />
              <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                Product Detection
              </span>
            </div>
            <h1 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">Capture product quality</h1>
            <p className="text-sm text-ink/65 sm:text-base">
              Use one clear photo to analyze visual quality indicators.
            </p>
          </div>
        </m.section>

        {/* Elegant Minimal Stepper */}
        <m.section variants={fadeUp} className="rounded-2xl border-2 border-ink bg-white px-4 py-3 shadow-brutal-xs">
          <div className="flex items-center justify-between">
            {workflowSteps.map((item, index) => {
              const isActive = index === activeStepIndex
              const isDone = index === 0 && isReady
              return (
                <div key={item} className="flex items-center gap-1.5 sm:gap-2">
                  <div
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink text-[11px] font-bold font-mono transition-colors",
                      isActive || isDone ? "bg-terracotta text-cream" : "bg-cream text-ink/40"
                    )}
                  >
                    {index + 1}
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-bold tracking-wider uppercase transition-colors",
                      isActive || isDone ? "text-ink" : "text-ink/45"
                    )}
                  >
                    {item}
                  </span>
                  {index < workflowSteps.length - 1 && (
                    <div className="h-[1px] w-3 bg-ink/20 sm:w-6 shrink-0" />
                  )}
                </div>
              )
            })}
          </div>
        </m.section>

        {/* Main Photo Card */}
        <m.section variants={fadeUp}>
          <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
            <div className="absolute inset-x-0 top-0 h-2 bg-terracotta" />
            <CardContent className="space-y-5 p-5 pt-7">
              {/* Photo Box */}
              <div className="relative h-80 contain-paint overflow-hidden rounded-[1.5rem] border-2 border-dashed border-ink bg-cream">
                <AnimatePresence>
                  {step === "detecting" && <ScannerOverlay />}
                </AnimatePresence>

                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Selected product"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 text-xs font-semibold text-ink shadow-brutal-xs transition-all active:translate-y-0.5 active:shadow-none"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Change Photo
                    </button>
                    {isReady ? (
                      <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-sage px-3 py-2 text-xs font-semibold text-cream shadow-brutal-sage">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Ready to Analyze
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-ink bg-white shadow-brutal-xs animate-pulse">
                      <Camera className="h-8 w-8 text-ink" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-ink">Place product photo here</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Make sure the product is sharp, centered, and fully visible.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Controls based on Photo State */}
              {!previewUrl ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12 gap-2 rounded-2xl border-2 border-ink bg-white text-ink shadow-brutal-xs transition-all hover:bg-cream hover:shadow-none active:translate-y-0.5 active:shadow-none"
                      disabled={isSubmitting}
                      onClick={() => void pickImageFromSource(CameraSource.Camera)}
                    >
                      <Camera className="h-4 w-4" />
                      Camera
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12 gap-2 rounded-2xl border-2 border-ink bg-white text-ink shadow-brutal-xs transition-all hover:bg-cream hover:shadow-none active:translate-y-0.5 active:shadow-none"
                      disabled={isSubmitting}
                      onClick={() => void pickImageFromSource(CameraSource.Photos)}
                    >
                      <ImageIcon className="h-4 w-4" />
                      Gallery
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {photoTips.map((tip) => (
                      <div key={tip} className="rounded-2xl border border-ink/15 bg-cream/50 p-2.5 text-center flex items-center justify-center">
                        <p className="text-[10px] font-bold text-ink/65 uppercase tracking-wider">{tip}</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="pt-2">
                  <Button
                    onClick={handleDetect}
                    disabled={isSubmitting || !isReady}
                    className="h-14 w-full gap-2 rounded-2xl border-2 border-ink bg-terracotta text-base font-semibold text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <m.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="h-4 w-4 rounded-full border-2 border-cream border-t-transparent"
                        />
                        {ctaLabel}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        {ctaLabel}
                      </>
                    )}
                  </Button>
                </div>
              )}

              {!isOnline && (
                <ErrorBanner message="Tidak ada koneksi internet. Periksa jaringan Anda dan coba lagi." />
              )}
              {errorMessage ? <ErrorBanner message={errorMessage} /> : null}
            </CardContent>
          </Card>
        </m.section>
      </m.div>

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" />
    </div>
  )
}
