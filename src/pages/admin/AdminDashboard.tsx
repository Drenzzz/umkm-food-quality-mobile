import { useCallback, useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchAdminDashboard, type AdminDashboardResponse } from "@/lib/api"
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


export default function AdminDashboard() {
  const token = getStoredToken()
  const [summary, setSummary] = useState<AdminDashboardResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    if (!token) {
      setErrorMessage("Login required")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetchAdminDashboard(token)
      setSummary(response)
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
              Active model is ready for detection requests.
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}
