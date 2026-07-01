import { useCallback, useEffect, useState } from "react"
import { Activity, Boxes, ShieldAlert } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  fetchAdminDashboard,
  fetchAdminModels,
  type AdminDashboardResponse,
  type AdminModelItemResponse,
  type AdminModelRegistryResponse,
} from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { ErrorBanner } from "@/components/error-banner"
import { cn } from "@/lib/utils"


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  }),
}


function MarqueeText({ text, className }: { text: string; className?: string }) {
  const shouldScroll = text.length > 14

  if (!shouldScroll) return <span className={className}>{text}</span>

  return (
    <span className="block overflow-hidden whitespace-nowrap" title={text}>
      <motion.span
        className={cn("gpu-layer", className)}
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: Math.max(7, text.length * 0.18), repeat: Infinity, ease: "linear", repeatDelay: 1 }}
      >
        {text}
        <span className="px-6">{text}</span>
      </motion.span>
    </span>
  )
}


function SummaryCard({ label, value, tone = "ink", marquee = false }: { label: string; value: string | number; tone?: "ink" | "sage" | "terracotta"; marquee?: boolean }) {
  const text = tone === "sage" ? "text-sage" : tone === "terracotta" ? "text-terracotta" : "text-ink"
  const valueText = String(value)
  const valueClassName = `block font-mono font-bold leading-none ${text} ${marquee ? "text-2xl" : "text-3xl"}`

  return (
    <Card className="rounded-[1.5rem] border-2 border-ink bg-white py-0 shadow-brutal-xs">
      <CardContent className="min-w-0 p-4">
        {marquee ? (
          <MarqueeText text={valueText} className={valueClassName} />
        ) : (
          <p className={valueClassName}>{valueText}</p>
        )}
        <p className="mt-2 truncate text-[10px] font-semibold uppercase tracking-widest text-ink/45">{label}</p>
      </CardContent>
    </Card>
  )
}


function getQualityBadgeVariant(model: AdminModelItemResponse): "default" | "destructive" | "outline" {
  if (model.passed_quality_gate === true) return "default"
  if (model.passed_quality_gate === false) return "destructive"
  return "outline"
}


function getQualityLabel(model: AdminModelItemResponse): string {
  if (model.passed_quality_gate === true) return "Gate Passed"
  if (model.passed_quality_gate === false) return "Gate Failed"
  return "Unknown"
}


function ModelHealthCard({ registry }: { registry: AdminModelRegistryResponse }) {
  const activeModel = registry.models.find((model) => model.is_active) ?? null

  return (
    <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
      <div className="absolute inset-x-0 top-0 h-2 bg-sage" />
      <CardContent className="space-y-5 p-5 pt-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Model Health</p>
            <h2 className="font-serif text-3xl text-ink">Registry</h2>
          </div>
          <Activity className="h-6 w-6 text-sage" />
        </div>

        {activeModel ? (
          <div className="rounded-2xl border-2 border-ink bg-cream p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <MarqueeText text={activeModel.experiment_id} className="inline-block font-semibold text-ink" />
                <p className="text-sm text-muted-foreground">{activeModel.model_family}</p>
              </div>
              <Badge variant={getQualityBadgeVariant(activeModel)} className="h-7 border border-ink/30 px-3">
                {getQualityLabel(activeModel)}
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-ink/45">Threshold</p>
                <p className="font-mono font-semibold text-ink">{activeModel.threshold}</p>
              </div>
              <div>
                <p className="text-ink/45">Sample</p>
                <p className="font-mono font-semibold text-ink">{activeModel.quality_sample_count ?? "N/A"}</p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="space-y-3">
          {registry.models.map((model) => (
            <div key={model.experiment_id} className="flex items-center justify-between gap-3 rounded-2xl border border-ink/15 bg-white px-3 py-2.5 text-sm">
              <div className="min-w-0">
                <MarqueeText text={model.experiment_id} className="inline-block font-semibold text-ink" />
                <p className="text-muted-foreground">Threshold {model.threshold}</p>
              </div>
              {model.is_active ? <span className="rounded-full bg-sage px-2 py-1 text-xs font-semibold text-cream">Active</span> : null}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}


export default function AdminDashboard() {
  const { token } = useAuth()
  const [summary, setSummary] = useState<AdminDashboardResponse | null>(null)
  const [modelRegistry, setModelRegistry] = useState<AdminModelRegistryResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    if (!token) {
      setErrorMessage("Login required")
      setIsLoading(false)
      return
    }

    try {
      const [dashboardResponse, modelsResponse] = await Promise.all([
        fetchAdminDashboard(token),
        fetchAdminModels(token),
      ])
      setSummary(dashboardResponse)
      setModelRegistry(modelsResponse)
      setErrorMessage("")
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load admin dashboard")
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    // Valid data-fetching-on-mount pattern: loadDashboard calls setState
    // which is expected for async data loading.
    void loadDashboard()
  }, [loadDashboard])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
        <div className="h-48 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
      </div>
    )
  }

  const maxChartValue = Math.max(summary?.total_layak_jual ?? 0, summary?.total_tidak_layak_jual ?? 0, 1)

  return (
    <motion.div initial="hidden" animate="show" className="space-y-5 pb-10">
      <motion.section custom={0} variants={fadeUp} className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="h-1 w-8 bg-terracotta" />
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">Admin Control</span>
        </div>
        <h1 className="font-serif text-5xl leading-none text-ink">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Ringkasan deteksi dan kesehatan model aktif.</p>
      </motion.section>

      {errorMessage ? (
        <ErrorBanner
          message={errorMessage}
          onRetry={() => {
            setIsLoading(true)
            void loadDashboard()
          }}
        />
      ) : summary ? (
        <>
          <motion.section custom={1} variants={fadeUp} className="grid grid-cols-2 gap-3">
            <SummaryCard label="Total" value={summary.total_detections} />
            <SummaryCard label="Layak" value={summary.total_layak_jual} tone="sage" />
            <SummaryCard label="Tidak Layak Jual" value={summary.total_tidak_layak_jual} tone="terracotta" />
            <SummaryCard label="Active Model" value={summary.active_model_version} marquee />
          </motion.section>

          <motion.section custom={2} variants={fadeUp}>
            <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sage">
              <div className="absolute inset-x-0 top-0 h-2 bg-terracotta" />
              <CardContent className="p-5 pt-7">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-ink/45">Distribusi</p>
                    <h2 className="font-serif text-3xl text-ink">Hasil Produk</h2>
                  </div>
                  <Boxes className="h-6 w-6 text-terracotta" />
                </div>
                <div className="grid h-40 grid-cols-2 items-end gap-4 border-b-2 border-ink/20 px-2 pt-4">
                  <div className="flex h-full flex-col justify-end gap-2">
                    <div
                      className="min-h-3 rounded-t-2xl border-2 border-ink bg-sage shadow-brutal-xs"
                      style={{ height: `${Math.max(8, (summary.total_layak_jual / maxChartValue) * 100)}%` }}
                    />
                    <div className="text-center">
                      <p className="font-mono text-lg font-bold text-ink">{summary.total_layak_jual}</p>
                      <p className="text-xs text-muted-foreground">Layak</p>
                    </div>
                  </div>
                  <div className="flex h-full flex-col justify-end gap-2">
                    <div
                      className="min-h-3 rounded-t-2xl border-2 border-ink bg-terracotta shadow-brutal-xs"
                      style={{ height: `${Math.max(8, (summary.total_tidak_layak_jual / maxChartValue) * 100)}%` }}
                    />
                    <div className="text-center">
                      <p className="font-mono text-lg font-bold text-ink">{summary.total_tidak_layak_jual}</p>
                      <p className="text-xs text-muted-foreground">Tidak Layak Jual</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.section>

          <motion.section custom={3} variants={fadeUp}>
            {modelRegistry ? <ModelHealthCard registry={modelRegistry} /> : (
              <Card className="rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
                <CardContent className="flex items-center gap-3 p-5">
                  <ShieldAlert className="h-5 w-5 text-terracotta" />
                  <p className="text-sm text-muted-foreground">Active model metadata is not available.</p>
                </CardContent>
              </Card>
            )}
          </motion.section>
        </>
      ) : null}
    </motion.div>
  )
}
