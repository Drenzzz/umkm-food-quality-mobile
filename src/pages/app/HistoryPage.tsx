import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Image as ImageIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fetchHistoryList, type HistoryListItem } from "@/lib/api"
import { getStoredToken } from "@/lib/auth"


type FilterValue = "all" | "layak_jual" | "tidak_layak_jual"


function formatDate(isoString: string): string {
  const date = new Date(isoString)
  const day = date.getDate()
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ]
  const month = monthNames[date.getMonth()]
  const year = date.getFullYear()
  return `${day} ${month} ${year}`
}


function getLabelDisplay(labelKey: string): string {
  if (labelKey === "layak_jual") return "Layak Jual"
  if (labelKey === "tidak_layak_jual") return "Tidak Layak Jual"
  return labelKey
}


function getBadgeVariant(labelKey: string): "default" | "destructive" {
  return labelKey === "layak_jual" ? "default" : "destructive"
}


function HistoryItemCard({ item }: { item: HistoryListItem }) {
  const navigate = useNavigate()

  return (
    <Card
      className="cursor-pointer rounded-xl border border-border bg-card py-0 shadow-none transition-colors hover:bg-muted/50"
      onClick={() => navigate(`/app/result/${item.id}`)}
    >
      <CardContent className="flex min-h-24 items-center gap-4 p-4">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded bg-muted">
          <img
            src={item.image_url}
            alt={getLabelDisplay(item.label_key)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <ImageIcon className="h-6 w-6 text-muted-foreground" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={getBadgeVariant(item.label_key)} className="h-6 border-border px-3">
              {getLabelDisplay(item.label_key)}
            </Badge>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatDate(item.created_at)}
            </span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold">{item.confidence_score}%</span>
          </div>

          <p className="text-xs text-muted-foreground">Akurasi Deteksi</p>
        </div>
      </CardContent>
    </Card>
  )
}


export default function HistoryPage() {
  const navigate = useNavigate()
  const token = getStoredToken()
  const [items, setItems] = useState<HistoryListItem[]>([])
  const [filter, setFilter] = useState<FilterValue>("all")
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  const loadHistory = useCallback(async () => {
    if (!token) {
      setErrorMessage("Login required")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetchHistoryList(token)
      setItems(response.items)
      setErrorMessage("")
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load history")
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  const filteredItems = useMemo(() => {
    if (filter === "all") return items
    return items.filter((item) => item.label_key === filter)
  }, [items, filter])

  if (isLoading) {
    return (
      <div className="space-y-4 px-1">
        <h1 className="text-2xl font-bold tracking-tight">Riwayat Deteksi</h1>
        <p className="text-sm text-muted-foreground">Memuat riwayat...</p>
      </div>
    )
  }

  return (
    <div className="space-y-5 px-1 pb-6">
      <h1 className="text-2xl font-bold tracking-tight">Riwayat Deteksi</h1>

      <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterValue)}>
        <TabsList variant="line" className="grid h-auto w-full grid-cols-3 gap-2 p-0">
          <TabsTrigger className="h-9 rounded-full border border-border px-3 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground" value="all">Semua</TabsTrigger>
          <TabsTrigger className="h-9 rounded-full border border-border px-3 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground" value="layak_jual">Layak Jual</TabsTrigger>
          <TabsTrigger className="h-9 rounded-full border border-border px-3 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground" value="tidak_layak_jual">Tidak Layak Jual</TabsTrigger>
        </TabsList>
      </Tabs>

      {errorMessage ? (
        <div className="space-y-3">
          <p className="text-sm text-destructive">{errorMessage}</p>
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={() => {
              setIsLoading(true)
              void loadHistory()
            }}
          >
            Coba lagi
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border bg-muted/40">
            <ImageIcon className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="font-medium">Belum ada riwayat</p>
            <p className="text-sm text-muted-foreground">
              {filter === "all"
                ? "Mulai deteksi pertama untuk melihat riwayat di sini"
                : "Tidak ada deteksi dengan filter ini"}
            </p>
          </div>
          {filter === "all" && (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0"
              onClick={() => navigate("/app/detect")}
            >
              Mulai Deteksi
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4 pb-8">
          {filteredItems.map((item) => (
            <HistoryItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}
