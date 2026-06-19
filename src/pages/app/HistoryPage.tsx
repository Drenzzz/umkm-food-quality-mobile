import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, CheckCheck, Image as ImageIcon, ScanSearch, Trash2, X } from "lucide-react"
import { m, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EmptyState } from "@/components/empty-state"
import { ErrorBanner } from "@/components/error-banner"
import { ConfidenceRing } from "@/components/motion/ConfidenceRing"
import { deleteHistoryBulk, fetchHistoryList, type HistoryListItem } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { useConfirm } from "@/lib/confirm-context"
import { useToast } from "@/lib/toast-context"
import { cn } from "@/lib/utils"


type FilterValue = "all" | "layak_jual" | "tidak_layak_jual"

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
}


function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}


function getLabelDisplay(labelKey: string): string {
  if (labelKey === "layak_jual") return "Layak Jual"
  if (labelKey === "tidak_layak_jual") return "Tidak Layak Jual"
  return labelKey
}


function HistoryItemCard({
  isSelectionMode,
  isSelected,
  item,
  onSelect,
}: {
  isSelectionMode: boolean
  isSelected: boolean
  item: HistoryListItem
  onSelect: (id: number) => void
}) {
  const navigate = useNavigate()
  const isSellable = item.label_key === "layak_jual"

  function handleClick() {
    if (isSelectionMode) {
      onSelect(item.id)
      return
    }

    navigate(`/app/result/${item.id}`)
  }

  return (
    <m.div variants={fadeUp} className="cv-auto">
      <Card
        className={cn(
          "relative cursor-pointer overflow-hidden rounded-[1.75rem] border-2 border-ink bg-white py-0 shadow-brutal-sm transition-transform active:translate-x-[2px] active:translate-y-[2px]",
          isSelected ? "ring-2 ring-sage" : "",
        )}
        onClick={handleClick}
      >
        <div className={cn("absolute inset-x-0 top-0 h-1.5", isSellable ? "bg-sage" : "bg-terracotta")} />
        <CardContent className="grid grid-cols-[76px_1fr_auto] items-center gap-4 p-4 pt-5">
          <div className="relative h-16 w-16 overflow-hidden rounded-2xl border-2 border-ink bg-cream">
            <img
              src={item.image_url}
              alt={getLabelDisplay(item.label_key)}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <ImageIcon className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-ink/25" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-lg font-semibold leading-tight text-ink">{getLabelDisplay(item.label_key)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{formatDate(item.created_at)}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full border border-ink/20 bg-cream">
              <div
                className={cn("h-full rounded-full", isSellable ? "bg-sage" : "bg-terracotta")}
                style={{ width: `${Math.max(0, Math.min(100, item.confidence_score))}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            {isSelectionMode ? (
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink text-xs font-bold",
                  isSelected ? "bg-sage text-cream" : "bg-cream text-ink/45",
                )}
              >
                {isSelected ? <CheckCheck className="h-4 w-4" /> : null}
              </div>
            ) : (
              <>
                <ConfidenceRing
                  value={item.confidence_score}
                  size={48}
                  strokeWidth={4}
                  valueClassName="text-[10px]"
                  decimals={0}
                  animate={false}
                />
                <ArrowRight className="h-4 w-4 text-ink/45" />
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </m.div>
  )
}


export default function HistoryPage() {
  const navigate = useNavigate()
  const { token } = useAuth()
  const { confirm } = useConfirm()
  const { showToast } = useToast()
  const [items, setItems] = useState<HistoryListItem[]>([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [filter, setFilter] = useState<FilterValue>("all")
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [errorMessage, setErrorMessage] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const deferredFilter = useDeferredValue(filter)
  const PAGE_SIZE = 20

  const loadHistory = useCallback(async (reset = true) => {
    if (!token) {
      setErrorMessage("Login required")
      setIsLoading(false)
      return
    }

    try {
      const newOffset = reset ? 0 : offset
      const response = await fetchHistoryList(token, newOffset, PAGE_SIZE)
      if (reset) {
        setItems(response.items)
        setOffset(response.items.length)
      } else {
        setItems((current) => [...current, ...response.items])
        setOffset((current) => current + response.items.length)
      }
      setTotal(response.total)
      setErrorMessage("")
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load history")
    } finally {
      setIsLoading(false)
      setIsLoadingMore(false)
    }
  }, [token, offset])

  useEffect(() => {
    void loadHistory(true)
  }, [token])

  const filteredItems = useMemo(() => {
    if (deferredFilter === "all") return items
    return items.filter((item) => item.label_key === deferredFilter)
  }, [items, deferredFilter])

  const isSelectionMode = selectedIds.length > 0

  const sellableCount = items.filter((item) => item.label_key === "layak_jual").length
  const rejectedCount = items.filter((item) => item.label_key === "tidak_layak_jual").length

  function toggleItemSelection(id: number) {
    setSelectedIds((current) => (current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id]))
  }

  async function handleBulkDelete() {
    if (!token || selectedIds.length === 0) {
      return
    }

    const confirmed = await confirm({
      title: "Delete selected history?",
      description: `This will remove ${selectedIds.length} selected history item(s).`,
      confirmLabel: "Delete Selected",
      cancelLabel: "Keep Items",
      variant: "destructive",
    })

    if (!confirmed) {
      return
    }

    setIsDeleting(true)

    try {
      await deleteHistoryBulk(token, { ids: selectedIds })
      setItems((current) => current.filter((item) => !selectedIds.includes(item.id)))
      setTotal((current) => current - selectedIds.length)
      setSelectedIds([])
      showToast({ type: "success", message: "Selected history deleted successfully" })
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete selected history"
      setErrorMessage(message)
      showToast({ type: "error", message })
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-5 pb-32">
        <div className="h-20 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
        <div className="h-36 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
        <div className="h-28 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
      </div>
    )
  }

  return (
    <m.div initial="hidden" animate="show" className="space-y-5 pb-32">
      <m.section variants={fadeUp} className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="h-1 w-8 bg-terracotta" />
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">Arsip Kualitas</span>
        </div>
        <h1 className="font-serif text-5xl leading-none text-ink">Riwayat</h1>
        <p className="text-sm text-muted-foreground">Semua hasil deteksi produk tersimpan rapi di sini.</p>
      </m.section>

      <m.section variants={fadeUp} className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border-2 border-ink bg-white p-3 shadow-brutal-xs">
          <p className="font-mono text-2xl font-bold text-ink">{total}</p>
          <p className="text-[10px] uppercase tracking-widest text-ink/45">Total</p>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-sage/10 p-3 shadow-brutal-xs">
          <p className="font-mono text-2xl font-bold text-sage">{sellableCount}</p>
          <p className="text-[10px] uppercase tracking-widest text-ink/45">Layak</p>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-terracotta/10 p-3 shadow-brutal-xs">
          <p className="font-mono text-2xl font-bold text-terracotta">{rejectedCount}</p>
          <p className="text-[10px] uppercase tracking-widest text-ink/45">Tidak Layak Jual</p>
        </div>
      </m.section>

      <m.section variants={fadeUp} className="rounded-[1.75rem] border-2 border-ink bg-white p-3 shadow-brutal-xs">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-ink">History Actions</p>
            <p className="text-xs text-muted-foreground">
              {isSelectionMode ? `${selectedIds.length} item(s) selected` : "Tap cards to open details, or start multi-select."}
            </p>
          </div>
          <div className="flex gap-2">
            {isSelectionMode ? (
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-2xl border-2 border-ink bg-white px-3 shadow-brutal-xs"
                onClick={() => setSelectedIds([])}
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-2xl border-2 border-ink bg-white px-3 shadow-brutal-xs"
              onClick={() => {
                if (filteredItems.length > 0) {
                  setSelectedIds(filteredItems.map((item) => item.id))
                }
              }}
              disabled={filteredItems.length === 0 || isSelectionMode}
            >
              <CheckCheck className="h-4 w-4" />
              Select All
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="h-10 rounded-2xl border-2 border-ink bg-rose px-3 text-cream shadow-brutal-xs"
              onClick={() => void handleBulkDelete()}
              disabled={!isSelectionMode || isDeleting}
            >
              <Trash2 className="h-4 w-4" />
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </m.section>

      <m.section variants={fadeUp}>
        <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterValue)}>
          <TabsList className="grid h-auto w-full grid-cols-3 gap-2 rounded-none bg-transparent p-0">
            <TabsTrigger className="h-10 rounded-2xl !border-2 !border-ink bg-white px-3 text-xs font-semibold text-ink/55 shadow-brutal-xs data-active:!bg-ink data-active:!text-cream data-active:shadow-none" value="all">Semua</TabsTrigger>
            <TabsTrigger className="h-10 rounded-2xl !border-2 !border-ink bg-white px-3 text-xs font-semibold text-ink/55 shadow-brutal-xs data-active:!bg-sage data-active:!text-cream data-active:shadow-none" value="layak_jual">Layak</TabsTrigger>
            <TabsTrigger className="h-10 rounded-2xl !border-2 !border-ink bg-white px-2 text-[10px] font-semibold leading-tight text-ink/55 shadow-brutal-xs data-active:!bg-terracotta data-active:!text-cream data-active:shadow-none" value="tidak_layak_jual">Tidak Layak Jual</TabsTrigger>
          </TabsList>
        </Tabs>
      </m.section>

      {errorMessage ? (
        <ErrorBanner
          message={errorMessage}
          onRetry={() => {
            setIsLoading(true)
            void loadHistory()
          }}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title={filter === "all" ? "Belum ada riwayat" : "Filter masih kosong"}
          description={filter === "all" ? "Mulai deteksi pertama untuk mengisi arsip kualitas." : "Coba pilih filter lain atau buat deteksi baru."}
          actionLabel={filter === "all" ? "Mulai Deteksi" : undefined}
          onAction={filter === "all" ? () => navigate("/app/detect") : undefined}
          icon={<ScanSearch className="h-6 w-6 text-ink/45" />}
        />
      ) : (
        <m.div variants={fadeUp} className="space-y-4">
          {filteredItems.map((item) => (
            <HistoryItemCard
              key={item.id}
              isSelectionMode={isSelectionMode}
              isSelected={selectedIds.includes(item.id)}
              item={item}
              onSelect={toggleItemSelection}
            />
          ))}
          {items.length < total && !isSelectionMode && (
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full rounded-2xl border-2 border-ink bg-white text-ink shadow-brutal-xs"
              onClick={() => {
                setIsLoadingMore(true)
                void loadHistory(false)
              }}
              disabled={isLoadingMore}
            >
              {isLoadingMore ? "Loading..." : `Load More (${items.length} of ${total})`}
            </Button>
          )}
        </m.div>
      )}
    </m.div>
  )
}
