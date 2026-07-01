import { useCallback, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, CalendarDays, Image as ImageIcon, ShieldCheck } from "lucide-react"
import { motion, type Variants } from "motion/react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ConfidenceRing } from "@/components/motion/ConfidenceRing"
import { ErrorBanner } from "@/components/error-banner"
import { fetchAdminDetectionDetail, type AdminDetectionDetailResponse } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  }),
}


function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}


function getLabelDisplay(labelKey: string): string {
  if (labelKey === "layak_jual") return "Sellable"
  if (labelKey === "tidak_layak_jual") return "Not Sellable"
  return labelKey
}


type LabelTone = {
  accent: string
  dotClass: string
  toneClass: string
  ringVariant: "sage" | "terracotta"
}


function getLabelTone(labelKey: string): LabelTone {
  const isSellable = labelKey === "layak_jual"
  return {
    accent: isSellable ? "var(--color-sage)" : "var(--color-terracotta)",
    dotClass: isSellable ? "bg-sage" : "bg-terracotta",
    toneClass: isSellable ? "text-sage" : "text-terracotta",
    ringVariant: isSellable ? "sage" : "terracotta",
  }
}


function formatNumericValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(6)
}


function getConfidenceNote(detail: AdminDetectionDetailResponse): string {
  return `This score is confidence for '${detail.label_key}', not a standalone product quality percentage.`
}


function getThresholdNote(detail: AdminDetectionDetailResponse): string {
  if (detail.label_key === "tidak_layak_jual") {
    return `Prediction flips to '${detail.label_key}' when raw score reaches or exceeds the active threshold.`
  }

  return `Prediction stays '${detail.label_key}' while raw score remains below the active threshold.`
}


function formatModelVersion(version: string): string {
  if (version === "exp_007_manual_with_stik") return "umkm_food_quality_v1 (legacy)"
  return version
}


function DetailRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">{label}</p>
      <p className="break-words text-sm font-medium text-ink">{value}</p>
    </div>
  )
}


export default function AdminDetectionDetailPage() {
  const navigate = useNavigate()
  const { detectionId } = useParams()
  const { token } = useAuth()
  const [detail, setDetail] = useState<AdminDetectionDetailResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isImageBroken, setIsImageBroken] = useState(false)

  const loadDetail = useCallback(async () => {
    if (!token) {
      setErrorMessage("Login required")
      setIsLoading(false)
      return
    }

    if (!detectionId) {
      setErrorMessage("Detection ID is missing")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetchAdminDetectionDetail(token, detectionId)
      setDetail(response)
      setErrorMessage("")
      setIsImageBroken(false)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load detection detail")
    } finally {
      setIsLoading(false)
    }
  }, [detectionId, token])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadDetail])

  if (isLoading) {
    return (
      <div className="space-y-4 pb-32">
        <div className="h-24 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
        <div className="h-72 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
      </div>
    )
  }

  if (errorMessage || !detail) {
    return (
      <div className="space-y-5 pb-32">
        <Button
          variant="link"
          className="h-auto p-0 text-ink"
          onClick={() => navigate("/admin/detections")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to detections
        </Button>
        <ErrorBanner
          message={errorMessage || "Detection detail was not found"}
          onRetry={() => {
            setIsLoading(true)
            void loadDetail()
          }}
        />
      </div>
    )
  }

  const tone = getLabelTone(detail.label_key)

  return (
    <motion.div initial="hidden" animate="show" className="space-y-5 pb-10">
      <motion.section custom={0} variants={fadeUp} className="space-y-4">
        <Button
          variant="link"
          className="h-auto p-0 text-ink/70 hover:text-ink"
          onClick={() => navigate("/admin/detections")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to detections
        </Button>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className={cn("h-1 w-8", tone.dotClass)} />
            <span className={cn("text-xs font-semibold uppercase tracking-widest", tone.toneClass)}>
              Review Detail
            </span>
          </div>
          <h1 className="font-serif text-5xl leading-none text-ink">Detection Detail</h1>
          <p className="text-sm text-muted-foreground">
            Full inspection of this admin detection record, including model internals and prediction metadata.
          </p>
        </div>
      </motion.section>

      <motion.section custom={1} variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="absolute inset-x-0 top-0 h-2" style={{ backgroundColor: tone.accent }} />
          <CardContent className="space-y-5 p-5 pt-7">
            <div className="relative contain-paint overflow-hidden rounded-[1.5rem] border-2 border-ink bg-cream">
              {!isImageBroken ? (
                <img
                  src={detail.image_url}
                  alt={getLabelDisplay(detail.label_key)}
                  className="aspect-[4/3] w-full object-cover"
                  onError={() => setIsImageBroken(true)}
                />
              ) : null}
              {isImageBroken ? (
                <div className="flex aspect-[4/3] w-full items-center justify-center">
                  <ImageIcon className="h-12 w-12 text-ink/35" />
                </div>
              ) : null}
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">Predicted Label</p>
                <h2 className="font-serif text-4xl leading-none text-ink">{getLabelDisplay(detail.label_key)}</h2>
                <div className="flex items-center gap-1.5 pt-2 text-xs text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>{formatDateTime(detail.created_at)}</span>
                </div>
              </div>
              <ConfidenceRing
                value={detail.confidence_score}
                size={96}
                strokeWidth={7}
                variant={tone.ringVariant}
                decimals={1}
                className="shrink-0"
                valueClassName="text-lg"
              />
            </div>

            <div className="rounded-2xl border-2 border-ink/15 bg-cream px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">Confidence Note</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{getConfidenceNote(detail)}</p>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      {detail.heatmap_base64 ? (
        <motion.section custom={1.5} variants={fadeUp}>
          <Card className="overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
            <CardContent className="space-y-3 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Visual Analysis</p>
                <p className="mt-1 text-xs text-muted-foreground">Grad-CAM heatmap — areas the model focused on</p>
              </div>
              <img
                src={`data:image/png;base64,${detail.heatmap_base64}`}
                alt="Grad-CAM heatmap"
                className="w-full rounded-xl border-2 border-ink object-contain"
              />
            </CardContent>
          </Card>
        </motion.section>
      ) : null}

      <motion.section custom={2} variants={fadeUp}>
        <Card className="rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <CardContent className="space-y-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Section</p>
              <h3 className="font-serif text-2xl text-ink">Detection Metadata</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Detection ID" value={`#${detail.id}`} />
              <DetailRow label="User ID" value={`#${detail.user_id}`} />
              <DetailRow label="Raw Score" value={formatNumericValue(detail.raw_score)} />
              <DetailRow label="Threshold" value={formatNumericValue(detail.threshold_used)} />
              <DetailRow label="Model Version" value={formatModelVersion(detail.model_version)} />
              <DetailRow label="Label Key" value={detail.label_key} />
            </div>
            <p className="rounded-2xl border-2 border-ink/15 bg-cream px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              {getThresholdNote(detail)}
            </p>
          </CardContent>
        </Card>
      </motion.section>

      <motion.section custom={3} variants={fadeUp}>
        <Card className="rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <CardContent className="space-y-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Section</p>
              <h3 className="font-serif text-2xl text-ink">Inference Metadata</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <DetailRow label="Active Model" value={detail.active_model_id} />
              <DetailRow label="Prediction Mode" value={detail.prediction_mode} />
              <DetailRow label="Class Index Layak" value={detail.class_indices.layak_jual ?? "N/A"} />
              <DetailRow label="Class Index Tidak Layak" value={detail.class_indices.tidak_layak_jual ?? "N/A"} />
            </div>
          </CardContent>
        </Card>
      </motion.section>

      <motion.section custom={4} variants={fadeUp}>
        <Accordion
          className="rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm"
          defaultValue={["explanation"]}
        >
          <AccordionItem value="explanation" className="border-ink/15 data-open:bg-transparent">
            <AccordionTrigger className="px-5 py-4 text-base font-semibold text-ink hover:no-underline">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sage" />
                Explanation
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
              <p>{detail.explanation}</p>
              <div className="mt-4 space-y-1 border-t-2 border-ink/10 pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">Image URL</p>
                <p className="break-all text-foreground">{detail.image_url}</p>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </motion.section>
    </motion.div>
  )
}
