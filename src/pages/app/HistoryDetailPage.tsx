import { useEffect, useState } from "react"
import { Link, Navigate, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Image as ImageIcon, Trash2 } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { deleteHistoryItem, fetchHistoryDetail, type HistoryDetailResponse } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { useConfirm } from "@/lib/confirm-context"
import { useToast } from "@/lib/toast-context"
import { cn } from "@/lib/utils"


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  }),
}


function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}


function getLabelDisplay(labelKey: string): string {
  if (labelKey === "layak_jual") return "Layak Jual"
  if (labelKey === "tidak_layak_jual") return "Tidak Layak Jual"
  return labelKey
}

export default function HistoryDetailPage() {
  const navigate = useNavigate()
  const { detectionId } = useParams()
  const { token } = useAuth()
  const { confirm } = useConfirm()
  const { showToast } = useToast()
  const [item, setItem] = useState<HistoryDetailResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  if (!detectionId) {
    return <Navigate to="/app/history" replace />
  }

  const historyId = detectionId

  useEffect(() => {
    async function loadItem() {
      if (!token) {
        setErrorMessage("Login required")
        setIsLoading(false)
        return
      }

      try {
        const response = await fetchHistoryDetail(token, historyId)
        setItem(response)
        setErrorMessage("")
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Failed to load history detail")
      } finally {
        setIsLoading(false)
      }
    }

    void loadItem()
  }, [historyId, token])

  async function handleDelete() {
    if (!token || !item) {
      return
    }

    const confirmed = await confirm({
      title: "Delete this history item?",
      description: "This detection result will be removed permanently from your history.",
      confirmLabel: "Delete Item",
      cancelLabel: "Keep Item",
      variant: "destructive",
    })

    if (!confirmed) {
      return
    }

    setIsDeleting(true)

    try {
      await deleteHistoryItem(token, item.id)
      showToast({ type: "success", message: "History item deleted successfully" })
      navigate("/app/history", { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete history item"
      setErrorMessage(message)
      showToast({ type: "error", message })
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <div className="h-72 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
  }

  if (!item) {
    return (
      <div className="space-y-4">
        <Link
          to="/app/history"
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-semibold text-ink shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to History
        </Link>
        <Card className="rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm">
          <CardContent className="p-6 text-sm font-medium text-rose">{errorMessage || "History item not found"}</CardContent>
        </Card>
      </div>
    )
  }

  const isSellable = item.label_key === "layak_jual"

  return (
    <motion.div initial="hidden" animate="show" className="space-y-6 pb-32">
      <motion.section custom={0} variants={fadeUp} className="space-y-4">
        <Link
          to="/app/history"
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-semibold text-ink shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to History
        </Link>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className={cn("h-1 w-8", isSellable ? "bg-sage" : "bg-terracotta")} />
            <span className={cn("text-xs font-semibold uppercase tracking-widest", isSellable ? "text-sage" : "text-terracotta")}>
              Stored Result
            </span>
          </div>
          <h1 className="font-serif text-5xl leading-none text-ink">History Detail</h1>
        </div>
      </motion.section>

      <motion.section custom={1} variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className={cn("absolute inset-x-0 top-0 h-2", isSellable ? "bg-sage" : "bg-terracotta")} />
          <CardContent className="space-y-5 p-6 pt-8">
            <div className="relative contain-paint overflow-hidden rounded-[1.5rem] border-2 border-ink bg-cream">
              <img src={item.image_url} alt={getLabelDisplay(item.label_key)} className="aspect-[4/3] w-full object-cover" />
              <ImageIcon className="absolute left-4 top-4 h-5 w-5 rounded-full bg-white/90 p-1 text-ink shadow-brutal-xs" />
            </div>

            <div className="space-y-2">
              <p className="text-2xl font-semibold text-ink">{getLabelDisplay(item.label_key)}</p>
              <p className="text-sm text-muted-foreground">Saved on {formatDate(item.created_at)}</p>
              <p className="rounded-2xl border-2 border-ink bg-cream px-4 py-3 text-sm leading-relaxed text-ink">{item.explanation}</p>

              {item.heatmap_base64 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Visual Analysis</p>
                  <img
                    src={`data:image/png;base64,${item.heatmap_base64}`}
                    alt="Grad-CAM heatmap"
                    className="w-full rounded-xl border-2 border-ink object-contain"
                  />
                </div>
              ) : null}
            </div>

            {errorMessage ? (
              <p className="rounded-2xl border-2 border-rose bg-rose/10 px-4 py-3 text-sm font-medium text-rose">
                {errorMessage}
              </p>
            ) : null}

            <Button
              type="button"
              variant="destructive"
              className="h-12 w-full rounded-2xl border-2 border-ink bg-rose text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
              onClick={() => void handleDelete()}
              disabled={isDeleting}
            >
              <Trash2 className="h-4 w-4" />
              {isDeleting ? "Deleting..." : "Delete History Item"}
            </Button>
          </CardContent>
        </Card>
      </motion.section>
    </motion.div>
  )
}
