import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, Search } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fetchAdminDetections, type AdminDetectionItem } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"


type FilterValue = "all" | "layak_jual" | "tidak_layak_jual"

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
  }),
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


function DetectionCard({ item, index }: { item: AdminDetectionItem; index: number }) {
  const navigate = useNavigate()
  const isSellable = item.label_key === "layak_jual"

  return (
    <motion.div custom={index} variants={fadeUp}>
      <Card
        className="relative cursor-pointer overflow-hidden rounded-[1.5rem] border-2 border-ink bg-white py-0 shadow-brutal-xs transition-transform active:translate-x-[2px] active:translate-y-[2px]"
        onClick={() => navigate(`/admin/detections/${item.id}`)}
      >
        <div className={cn("absolute inset-y-0 left-0 w-2", isSellable ? "bg-sage" : "bg-terracotta")} />
        <CardContent className="space-y-4 p-4 pl-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ink/40">#{item.id}</p>
              <h2 className="mt-1 text-lg font-semibold leading-tight text-ink">{getLabelDisplay(item.label_key)}</h2>
            </div>
            <span className="rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-semibold text-ink">
              {formatDate(item.created_at)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-sm">
            <div className="rounded-2xl border border-ink/15 bg-cream p-3">
              <p className="text-[10px] uppercase tracking-widest text-ink/40">User</p>
              <p className="font-mono font-semibold text-ink">#{item.user_id}</p>
            </div>
            <div className="rounded-2xl border border-ink/15 bg-cream p-3">
              <p className="text-[10px] uppercase tracking-widest text-ink/40">Conf</p>
              <p className="font-mono font-semibold text-ink">{item.confidence_score}%</p>
            </div>
            <div className="rounded-2xl border border-ink/15 bg-cream p-3">
              <p className="text-[10px] uppercase tracking-widest text-ink/40">Model</p>
              <p className="truncate font-mono font-semibold text-ink">{item.model_version}</p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{item.label_key}</span>
            <ArrowRight className="h-4 w-4 text-ink/45" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}


export default function AdminDetectionsPage() {
  const { token } = useAuth()
  const [items, setItems] = useState<AdminDetectionItem[]>([])
  const [filter, setFilter] = useState<FilterValue>("all")
  const [query, setQuery] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  const loadDetections = useCallback(async () => {
    if (!token) {
      setErrorMessage("Login required")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetchAdminDetections(token)
      setItems(response.items)
      setErrorMessage("")
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load admin detections")
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    void loadDetections()
  }, [loadDetections])

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesFilter = filter === "all" || item.label_key === filter
      const matchesQuery = !normalized
        || String(item.id).includes(normalized)
        || String(item.user_id).includes(normalized)
        || item.model_version.toLowerCase().includes(normalized)
        || item.label_key.toLowerCase().includes(normalized)
      return matchesFilter && matchesQuery
    })
  }, [filter, items, query])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-[2rem] border-2 border-ink bg-white shadow-brutal-sm" />
        <div className="h-36 animate-pulse rounded-[1.5rem] border-2 border-ink bg-white shadow-brutal-xs" />
      </div>
    )
  }

  return (
    <motion.div initial="hidden" animate="show" className="space-y-5 pb-10">
      <motion.section custom={0} variants={fadeUp} className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="h-1 w-8 bg-terracotta" />
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">Admin Records</span>
        </div>
        <h1 className="font-serif text-5xl leading-none text-ink">Detections</h1>
        <p className="text-sm text-muted-foreground">Cari, filter, dan audit semua record deteksi user.</p>
      </motion.section>

      <motion.section custom={1} variants={fadeUp} className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari ID, user, model, label..."
            className="h-12 rounded-2xl border-2 border-ink bg-white pl-11 text-base shadow-brutal-xs focus-visible:ring-0"
          />
        </div>
        <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterValue)}>
          <TabsList className="grid h-auto w-full grid-cols-3 gap-2 rounded-none bg-transparent p-0">
            <TabsTrigger className="h-10 rounded-2xl !border-2 !border-ink bg-white px-3 text-xs font-semibold text-ink/55 shadow-brutal-xs data-active:!bg-ink data-active:!text-cream data-active:shadow-none" value="all">Semua</TabsTrigger>
            <TabsTrigger className="h-10 rounded-2xl !border-2 !border-ink bg-white px-3 text-xs font-semibold text-ink/55 shadow-brutal-xs data-active:!bg-sage data-active:!text-cream data-active:shadow-none" value="layak_jual">Layak</TabsTrigger>
            <TabsTrigger className="h-10 rounded-2xl !border-2 !border-ink bg-white px-2 text-[10px] font-semibold leading-tight text-ink/55 shadow-brutal-xs data-active:!bg-terracotta data-active:!text-cream data-active:shadow-none" value="tidak_layak_jual">Tidak Layak Jual</TabsTrigger>
          </TabsList>
        </Tabs>
      </motion.section>

      {errorMessage ? (
        <div className="space-y-3">
          <p className="text-sm text-destructive">{errorMessage}</p>
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={() => {
              setIsLoading(true)
              void loadDetections()
            }}
          >
            Try again
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-[2rem] border-2 border-dashed border-ink bg-white p-8 text-center">
          <p className="font-serif text-2xl text-ink">No detections found</p>
          <p className="mt-2 text-sm text-muted-foreground">Ubah filter atau kata kunci pencarian.</p>
        </div>
      ) : (
        <motion.div variants={fadeUp} className="space-y-3">
          {filteredItems.map((item, index) => (
            <DetectionCard key={item.id} item={item} index={index + 2} />
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}
