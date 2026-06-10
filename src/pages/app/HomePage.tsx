import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, BookOpen, ScanSearch, Sparkles } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { EmailVerificationBanner } from "@/components/email-verification-banner"
import { Card, CardContent } from "@/components/ui/card"
import { ConfidenceRing } from "@/components/motion/ConfidenceRing"
import { EmptyState } from "@/components/empty-state"
import { fetchHistoryList, resendVerification, type HistoryListItem, type HistoryDetailResponse } from "@/lib/api"
import { getLatestDetection } from "@/lib/detect"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/lib/toast-context"
import { cn } from "@/lib/utils"


const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const } },
}


function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}


function RecentCard({ item }: { item: HistoryListItem }) {
  const navigate = useNavigate()
  const isSellable = item.label_key === "layak_jual"

  return (
    <button
      type="button"
      onClick={() => navigate(`/app/result/${item.id}`)}
      className="flex w-full items-center gap-3 rounded-2xl border border-ink/15 bg-white p-3 text-left transition-all active:translate-x-[1px] active:translate-y-[1px]"
    >
      <div className="relative h-12 w-12 shrink-0 contain-paint overflow-hidden rounded-xl border-2 border-ink/20 bg-cream">
        <img
          src={item.image_url}
          alt={item.label_key}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          {isSellable ? "Layak Jual" : "Tidak Layak Jual"}
        </p>
        <p className="text-xs text-muted-foreground">{formatDate(item.created_at)}</p>
      </div>
      <div className={cn("h-2 w-2 shrink-0 rounded-full", isSellable ? "bg-sage" : "bg-terracotta")} />
    </button>
  )
}


export default function HomePage() {
  const navigate = useNavigate()
  const { token, user } = useAuth()
  const { showToast } = useToast()
  const [history, setHistory] = useState<HistoryListItem[]>([])
  const [latestResult, setLatestResult] = useState<HistoryDetailResponse | null>(null)
  const [isResendingVerification, setIsResendingVerification] = useState(false)

  const firstName = user?.name?.split(" ")[0] ?? "Warga"

  const loadData = useCallback(async () => {
    if (!token) return
    try {
      const response = await fetchHistoryList(token)
      setHistory(response.items)
    } catch {
      // Non-critical — page still usable without history
    }
    const cached = getLatestDetection()
    if (cached) setLatestResult(cached)
  }, [token])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const sellableCount = history.filter((item) => item.label_key === "layak_jual").length
  const rejectedCount = history.filter((item) => item.label_key === "tidak_layak_jual").length
  const recentItems = history.slice(0, 3)

  async function handleResendVerification() {
    if (!token) {
      return
    }

    setIsResendingVerification(true)

    try {
      const response = await resendVerification(token)
      showToast({ type: "success", message: response.message })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Verification email request failed"
      showToast({ type: "error", message })
    } finally {
      setIsResendingVerification(false)
    }
  }

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="space-y-6 pb-32"
    >
      {/* Hero greeting */}
      <motion.section variants={fadeUp} className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="h-1 w-8 bg-terracotta" />
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            FoodQCheck
          </span>
        </div>
        <h1 className="font-serif text-5xl leading-tight text-ink">
          Halo, {firstName}
        </h1>
        <p className="text-base text-ink/60">
          Yuk, cek kualitas produk kering UMKM-mu hari ini
        </p>
      </motion.section>

      {/* Primary CTA */}
      <motion.section variants={fadeUp}>
        <Button
          onClick={() => navigate("/app/detect")}
          className="h-16 w-full gap-3 rounded-[2rem] border-2 border-ink bg-terracotta text-lg font-semibold text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          <Sparkles className="h-5 w-5" />
          Mulai Deteksi
        </Button>
      </motion.section>

      {user && !user.email_verified_at ? (
        <motion.section variants={fadeUp}>
          <EmailVerificationBanner isResending={isResendingVerification} onResend={() => void handleResendVerification()} />
        </motion.section>
      ) : null}

      {/* Stats triplet */}
      {history.length > 0 && (
        <motion.section variants={fadeUp} className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border-2 border-ink bg-white p-3 shadow-brutal-xs">
            <p className="font-mono text-2xl font-bold text-ink">{history.length}</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">Total</p>
          </div>
          <div className="rounded-2xl border-2 border-ink bg-sage/10 p-3 shadow-brutal-sage">
            <p className="font-mono text-2xl font-bold text-sage">{sellableCount}</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">Layak</p>
          </div>
          <div className="rounded-2xl border-2 border-ink bg-terracotta/10 p-3 shadow-brutal-xs">
            <p className="font-mono text-2xl font-bold text-terracotta">{rejectedCount}</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">Tidak Layak</p>
          </div>
        </motion.section>
      )}

      {/* Latest detection card */}
      <motion.section variants={fadeUp} className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-ink">Deteksi Terakhir</h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => navigate("/app/history")}
              className="text-xs font-semibold text-terracotta underline underline-offset-4"
            >
              Lihat semua
            </button>
          )}
        </div>

        {latestResult ? (
          <Card
            className="relative cursor-pointer overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm"
            onClick={() => navigate(`/app/result/${latestResult.id}`)}
          >
            <div className={cn(
              "absolute inset-x-0 top-0 h-2",
              latestResult.label_key === "layak_jual" ? "bg-sage" : "bg-terracotta"
            )} />
            <CardContent className="flex items-center gap-4 p-5 pt-6">
              <ConfidenceRing
                value={latestResult.confidence_score}
                size={72}
                strokeWidth={6}
                decimals={0}
                valueClassName="text-sm"
                className="shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-semibold text-ink">{latestResult.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatDate(latestResult.created_at)}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-cream shadow-brutal-xs">
                <ArrowRight className="h-4 w-4 text-ink" />
              </div>
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            title="Belum ada deteksi"
            description="Mulai deteksi pertama untuk melihat hasilnya di sini."
            actionLabel="Deteksi Sekarang"
            onAction={() => navigate("/app/detect")}
            icon={<ScanSearch className="h-6 w-6 text-ink/45" />}
          />
        )}
      </motion.section>

      {/* Recent history list */}
      {recentItems.length > 0 && (
        <motion.section variants={fadeUp} className="space-y-3">
          <h2 className="font-serif text-2xl text-ink">Riwayat Singkat</h2>
          <Card className="overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
            <CardContent className="flex flex-col gap-2 p-4">
              {recentItems.map((item) => (
                <RecentCard key={item.id} item={item} />
              ))}
            </CardContent>
          </Card>
        </motion.section>
      )}

      {/* Guide teaser */}
      <motion.section variants={fadeUp}>
        <button
          type="button"
          onClick={() => navigate("/app/guide")}
          className="flex w-full items-center justify-between rounded-[2rem] border-2 border-ink bg-white p-5 text-left shadow-brutal-sm transition-all active:translate-x-[2px] active:translate-y-[2px]"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-ink bg-sage/10 shadow-brutal-xs">
              <BookOpen className="h-5 w-5 text-sage" />
            </div>
            <div>
              <p className="font-semibold text-ink">Panduan Foto</p>
              <p className="text-sm text-muted-foreground">Tips supaya hasil deteksi akurat</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 shrink-0 text-ink/45" />
        </button>
      </motion.section>
    </motion.div>
  )
}
