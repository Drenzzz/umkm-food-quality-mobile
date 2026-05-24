import { useCallback, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Image as ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchAdminDetectionDetail, type AdminDetectionDetailResponse } from "@/lib/api"
import { getStoredToken } from "@/lib/auth"


function formatDate(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}


function getLabelDisplay(labelKey: string): string {
  if (labelKey === "layak_jual") return "Sellable"
  if (labelKey === "tidak_layak_jual") return "Not Sellable"
  return labelKey
}


function getBadgeVariant(labelKey: string): "default" | "destructive" {
  return labelKey === "layak_jual" ? "default" : "destructive"
}


function DetailRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-medium">{value}</p>
    </div>
  )
}


function formatNumericValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(6)
}


function getConfidenceDescription(detail: AdminDetectionDetailResponse): string {
  return `This score is confidence for '${detail.label_key}', not a standalone product quality percentage.`
}


function getThresholdDescription(detail: AdminDetectionDetailResponse): string {
  if (detail.label_key === "tidak_layak_jual") {
    return `Prediction changes to '${detail.label_key}' when raw score reaches or exceeds the active threshold.`
  }

  return `Prediction stays '${detail.label_key}' when raw score remains below the active threshold.`
}


export default function AdminDetectionDetailPage() {
  const navigate = useNavigate()
  const { detectionId } = useParams()
  const token = getStoredToken()
  const [detail, setDetail] = useState<AdminDetectionDetailResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)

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
      <div className="space-y-4">
        <Button variant="link" className="h-auto p-0" onClick={() => navigate("/admin/detections")}>Back to detections</Button>
        <h2 className="text-2xl font-bold tracking-tight">Detection Detail</h2>
        <p className="text-sm text-muted-foreground">Loading detection detail...</p>
      </div>
    )
  }

  if (errorMessage || !detail) {
    return (
      <div className="space-y-4">
        <Button variant="link" className="h-auto p-0" onClick={() => navigate("/admin/detections")}>Back to detections</Button>
        <h2 className="text-2xl font-bold tracking-tight">Detection Detail</h2>
        <p className="text-sm text-destructive">{errorMessage || "Detection detail was not found"}</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setIsLoading(true)
            void loadDetail()
          }}
        >
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5 pb-8">
      <Button variant="link" className="h-auto p-0" onClick={() => navigate("/admin/detections")}>Back to detections</Button>

      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Detection Detail</h2>
        <p className="text-sm text-muted-foreground">Review full detection metadata.</p>
      </div>

      <Card className="rounded-xl border border-border py-0 shadow-none">
        <CardContent className="space-y-4 p-4">
          <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-muted">
            <img src={detail.image_url} alt={detail.label} className="absolute inset-0 h-full w-full object-cover" />
            <ImageIcon className="h-10 w-10 text-muted-foreground" />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Badge variant={getBadgeVariant(detail.label_key)} className="h-6 px-3">
              {getLabelDisplay(detail.label_key)}
            </Badge>
            <span className="text-xs text-muted-foreground">{formatDate(detail.created_at)}</span>
          </div>

          <div>
            <p className="text-4xl font-bold tracking-tight">{detail.confidence_score}%</p>
            <p className="text-sm text-muted-foreground">Confidence for predicted label</p>
            <p className="mt-1 text-xs text-muted-foreground">{getConfidenceDescription(detail)}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border py-0 shadow-none">
        <CardHeader className="px-4 pt-4">
          <CardTitle>Detection Metadata</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4 pt-0">
          <div className="grid grid-cols-2 gap-4">
          <DetailRow label="Detection ID" value={`#${detail.id}`} />
          <DetailRow label="User ID" value={`#${detail.user_id}`} />
          <DetailRow label="Raw Score" value={formatNumericValue(detail.raw_score)} />
          <DetailRow label="Threshold" value={formatNumericValue(detail.threshold_used)} />
          <DetailRow label="Model Version" value={detail.model_version} />
          <DetailRow label="Label Key" value={detail.label_key} />
          </div>
          <p className="text-xs text-muted-foreground">{getThresholdDescription(detail)}</p>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border py-0 shadow-none">
        <CardHeader className="px-4 pt-4">
          <CardTitle>Inference Metadata</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 p-4 pt-0">
          <DetailRow label="Active Model" value={detail.active_model_id} />
          <DetailRow label="Prediction Mode" value={detail.prediction_mode} />
          <DetailRow label="Class Index Layak" value={detail.class_indices.layak_jual ?? "N/A"} />
          <DetailRow label="Class Index Tidak Layak" value={detail.class_indices.tidak_layak_jual ?? "N/A"} />
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border py-0 shadow-none">
        <CardHeader className="px-4 pt-4">
          <CardTitle>Explanation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4 pt-0 text-sm text-muted-foreground">
          <p>{detail.explanation}</p>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Image URL</p>
            <p className="break-all text-foreground">{detail.image_url}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
