import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, CalendarDays, Image as ImageIcon, Info, RotateCcw, ShieldCheck } from "lucide-react"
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
import { fetchHistoryDetail, fetchLatestHistory, type HistoryDetailResponse } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const } },
}


function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}


function getResultTone(result: HistoryDetailResponse) {
  const isSellable = result.label_key === "layak_jual"
  return {
    isSellable,
    color: isSellable ? "var(--color-sage)" : "var(--color-terracotta)",
    softClass: isSellable ? "bg-sage/10" : "bg-terracotta/10",
    title: isSellable ? "Produk siap naik etalase" : "Produk perlu dicek ulang",
  }
}

export default function ResultPage() {
  const navigate = useNavigate()
  const { detectionId } = useParams()
  const { token } = useAuth()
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
      <div className="space-y-4 pb-32">
        <div className="h-8 w-36 animate-pulse rounded-full bg-ink/10" />
        <div className="h-80 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="space-y-5 pb-32">
        <Button
          variant="link"
          className="h-auto p-0 text-ink"
          onClick={() => navigate("/app/detect")}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Deteksi
        </Button>
        <Card className="rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <CardContent className="space-y-4 p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-ink bg-cream">
              <Info className="h-6 w-6 text-terracotta" />
            </div>
            <div>
              <h1 className="font-serif text-3xl text-ink">Hasil tidak ditemukan</h1>
              <p className="mt-2 text-sm text-muted-foreground">{errorMessage || "Data hasil tidak tersedia di perangkat ini."}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const tone = getResultTone(result)

  return (
    <motion.div
      initial="hidden"
      animate="show"
      className="space-y-5 pb-32"
    >
      <motion.div variants={fadeUp} className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/app/detect")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink/70 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Deteksi
        </button>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-semibold text-ink shadow-brutal-xs">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(result.created_at)}
        </span>
      </motion.div>

      <motion.section variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="absolute inset-x-0 top-0 h-2" style={{ backgroundColor: tone.color }} />
          <CardContent className="grid gap-5 p-6 pt-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Hasil Deteksi</p>
                <h1 className="mt-2 font-serif text-5xl leading-none text-ink">{result.label}</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{tone.title}</p>
              </div>
              <ConfidenceRing
                value={result.confidence_score}
                variant={result.label_key === "layak_jual" ? "sage" : "terracotta"}
                size={112}
                strokeWidth={8}
                decimals={1}
                className="shrink-0"
                valueClassName="text-xl"
              />
            </div>

          </CardContent>
        </Card>
      </motion.section>

      <motion.section variants={fadeUp}>
        <Card className="overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="relative flex h-64 w-full items-center justify-center contain-paint bg-cream">
            {!isImageBroken ? (
              <img
                src={result.image_url}
                alt={result.label}
                className="absolute inset-0 h-full w-full object-cover"
                onError={() => setIsImageBroken(true)}
              />
            ) : null}
            {isImageBroken ? <ImageIcon className="h-12 w-12 text-ink/35" /> : null}
            <div className="absolute inset-0 border-b-2 border-ink/10" />
          </div>
        </Card>
      </motion.section>

      {result.heatmap_base64 ? (
        <motion.section variants={fadeUp}>
          <Card className="overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
            <div className="px-5 pt-4 pb-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Visual Analysis</p>
              <p className="mt-1 text-xs text-muted-foreground">Heatmap shows which areas the model focused on</p>
            </div>
            <div className="relative flex h-56 w-full items-center justify-center bg-cream px-4 pb-4">
              <img
                src={`data:image/png;base64,${result.heatmap_base64}`}
                alt="Grad-CAM heatmap"
                className="h-full w-full rounded-xl object-contain"
              />
            </div>
          </Card>
        </motion.section>
      ) : null}

      <motion.section variants={fadeUp}>
        <Accordion className="rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" defaultValue={["explanation"]}>
          <AccordionItem value="explanation" className="border-ink/15 data-open:bg-transparent">
            <AccordionTrigger className="px-5 py-4 text-base font-semibold text-ink hover:no-underline">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sage" />
                Penjelasan Sistem
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-5 text-sm leading-relaxed text-muted-foreground">
              <p>{result.explanation}</p>
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </motion.section>

      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          className="h-12 rounded-2xl border-2 border-ink bg-white text-ink shadow-brutal-xs transition-all hover:bg-cream hover:shadow-none"
          onClick={() => navigate("/app/detect")}
        >
          <RotateCcw className="h-4 w-4" />
          Deteksi Lagi
        </Button>
        <Button
          className="h-12 rounded-2xl border-2 border-ink bg-terracotta text-cream shadow-brutal-xs transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          onClick={() => navigate("/app/history")}
        >
          Riwayat
        </Button>
      </motion.div>

      {errorMessage ? <ErrorBanner message={errorMessage} /> : null}
    </motion.div>
  )
}
