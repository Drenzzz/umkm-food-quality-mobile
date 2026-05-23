import { useCallback, useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  fetchAdminDashboard,
  fetchAdminModels,
  type AdminDashboardResponse,
  type AdminModelItemResponse,
  type AdminModelRegistryResponse,
} from "@/lib/api"
import { getStoredToken } from "@/lib/auth"


function SummaryCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="rounded-xl border border-border py-0 shadow-none">
      <CardContent className="space-y-2 p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-3xl font-bold tracking-tight">{value}</p>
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
  if (model.passed_quality_gate === true) return "Quality Gate Passed"
  if (model.passed_quality_gate === false) return "Quality Gate Failed"
  return "Quality Unknown"
}


function ModelHealthCard({ registry }: { registry: AdminModelRegistryResponse }) {
  const activeModel = registry.models.find((model) => model.is_active) ?? null

  return (
    <Card className="rounded-xl border border-border py-0 shadow-none">
      <CardHeader className="px-4 pt-4">
        <CardTitle>Model Health</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        {activeModel ? (
          <div className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">{activeModel.experiment_id}</p>
                <p className="text-sm text-muted-foreground">{activeModel.model_family}</p>
              </div>
              <Badge variant={getQualityBadgeVariant(activeModel)}>{getQualityLabel(activeModel)}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Threshold</p>
                <p className="font-medium">{activeModel.threshold}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Sample Count</p>
                <p className="font-medium">{activeModel.quality_sample_count ?? "N/A"}</p>
              </div>
            </div>

            {activeModel.collapse_flags.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Warnings</p>
                <div className="flex flex-wrap gap-2">
                  {activeModel.collapse_flags.map((flag) => (
                    <Badge key={flag} variant="destructive">{flag}</Badge>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Active model passed the current quality checks.</p>
            )}
          </div>
        ) : null}

        <div className="space-y-3">
          <p className="text-sm font-medium">Available Models</p>
          <div className="space-y-3">
            {registry.models.map((model) => (
              <div key={model.experiment_id} className="rounded-xl border border-border p-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{model.experiment_id}</p>
                    <p className="text-muted-foreground">Threshold {model.threshold}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {model.is_active ? <Badge>Active</Badge> : null}
                    <Badge variant={getQualityBadgeVariant(model)}>{getQualityLabel(model)}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


export default function AdminDashboard() {
  const token = getStoredToken()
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
    const timer = window.setTimeout(() => {
      void loadDashboard()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadDashboard])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Loading admin dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Detection summary across all users.</p>
      </div>

      {errorMessage ? (
        <div className="space-y-3">
          <p className="text-sm text-destructive">{errorMessage}</p>
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={() => {
              setIsLoading(true)
              void loadDashboard()
            }}
          >
            Try again
          </Button>
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <SummaryCard label="Total Detections" value={summary.total_detections} />
            <SummaryCard label="Sellable" value={summary.total_layak_jual} />
            <SummaryCard label="Not Sellable" value={summary.total_tidak_layak_jual} />
            <SummaryCard label="Model Version" value={summary.active_model_version} />
          </div>

          <Card className="rounded-xl border border-border py-0 shadow-none">
            <CardHeader className="px-4 pt-4">
              <CardTitle>Model Status</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
              {modelRegistry?.active_model_id
                ? `Active model ${modelRegistry.active_model_id} is configured for backend inference.`
                : "Active model metadata is not available."}
            </CardContent>
          </Card>

          {modelRegistry ? <ModelHealthCard registry={modelRegistry} /> : null}
        </>
      ) : null}
    </div>
  )
}
