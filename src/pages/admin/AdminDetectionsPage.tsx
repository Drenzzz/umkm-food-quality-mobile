import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fetchAdminDetections, type AdminDetectionItem } from "@/lib/api"
import { getStoredToken } from "@/lib/auth"


type FilterValue = "all" | "layak_jual" | "tidak_layak_jual"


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


function DetectionCard({ item }: { item: AdminDetectionItem }) {
  const navigate = useNavigate()

  return (
    <Card
      className="cursor-pointer rounded-xl border border-border py-0 shadow-none transition-colors hover:bg-muted/50"
      onClick={() => navigate(`/admin/detections/${item.id}`)}
    >
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <Badge variant={getBadgeVariant(item.label_key)} className="h-6 px-3">
            {getLabelDisplay(item.label_key)}
          </Badge>
          <span className="text-xs text-muted-foreground">{formatDate(item.created_at)}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Detection ID</p>
            <p className="font-semibold">#{item.id}</p>
          </div>
          <div>
            <p className="text-muted-foreground">User ID</p>
            <p className="font-semibold">#{item.user_id}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Confidence</p>
            <p className="font-semibold">{item.confidence_score}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">Model</p>
            <p className="truncate font-semibold">{item.model_version}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


export default function AdminDetectionsPage() {
  const token = getStoredToken()
  const [items, setItems] = useState<AdminDetectionItem[]>([])
  const [filter, setFilter] = useState<FilterValue>("all")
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
    const timer = window.setTimeout(() => {
      void loadDetections()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadDetections])

  const filteredItems = useMemo(() => {
    if (filter === "all") return items
    return items.filter((item) => item.label_key === filter)
  }, [filter, items])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Detections</h2>
        <p className="text-sm text-muted-foreground">Loading admin detections...</p>
      </div>
    )
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Detections</h2>
        <p className="text-sm text-muted-foreground">All detection records submitted by users.</p>
      </div>

      <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterValue)}>
        <TabsList variant="line" className="grid h-auto w-full grid-cols-3 gap-2 p-0">
          <TabsTrigger className="h-9 rounded-full border border-border px-3 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground" value="all">All</TabsTrigger>
          <TabsTrigger className="h-9 rounded-full border border-border px-3 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground" value="layak_jual">Sellable</TabsTrigger>
          <TabsTrigger className="h-9 rounded-full border border-border px-3 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground" value="tidak_layak_jual">Not Sellable</TabsTrigger>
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
              void loadDetections()
            }}
          >
            Try again
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-2 text-center">
          <p className="font-medium">No detections found</p>
          <p className="text-sm text-muted-foreground">Detection records will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <DetectionCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}
