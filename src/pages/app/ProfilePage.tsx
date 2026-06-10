import { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { BarChart3, KeyRound, LogOut, Pencil, Shield, Trash2 } from "lucide-react"
import { motion, type Variants } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ErrorBanner } from "@/components/error-banner"
import { fetchHistoryList, type HistoryListItem } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"


const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  }),
}


function getInitials(name?: string | null): string {
  if (!name) return "FQ"
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "FQ"
}


function StatCard({ value, label, tone = "ink" }: { value: number | string; label: string; tone?: "ink" | "sage" | "terracotta" }) {
  const color = tone === "sage" ? "text-sage" : tone === "terracotta" ? "text-terracotta" : "text-ink"
  return (
    <div className={cn("rounded-2xl border-2 border-ink bg-white p-3", tone === "sage" ? "shadow-brutal-sage" : "shadow-brutal-xs")}>
      <p className={`font-mono text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-ink/45">{label}</p>
    </div>
  )
}


export default function ProfilePage() {
  const navigate = useNavigate()
  const { token, user, isAdmin, signOut } = useAuth()
  const [history, setHistory] = useState<HistoryListItem[]>([])
  const [errorMessage, setErrorMessage] = useState("")

  const loadStats = useCallback(async () => {
    if (!token) return
    try {
      const response = await fetchHistoryList(token)
      setHistory(response.items)
      setErrorMessage("")
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to load profile stats")
    }
  }, [token])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  async function handleLogout() {
    await signOut()
    navigate("/login", { replace: true })
  }

  const sellableCount = history.filter((item) => item.label_key === "layak_jual").length
  const rejectedCount = history.filter((item) => item.label_key === "tidak_layak_jual").length

  return (
    <motion.div initial="hidden" animate="show" className="space-y-6 pb-32">
      <motion.section custom={0} variants={fadeUp} className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="h-1 w-8 bg-terracotta" />
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">Akun UMKM</span>
        </div>
        <h1 className="font-serif text-5xl leading-none text-ink">Profil</h1>
      </motion.section>

      <motion.section custom={1} variants={fadeUp}>
        <Card className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-white py-0 shadow-brutal-sm">
          <div className="absolute inset-x-0 top-0 h-2 bg-terracotta" />
          <CardContent className="p-6 pt-8">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border-2 border-ink bg-cream font-serif text-3xl italic text-terracotta shadow-brutal-sm">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-2xl font-semibold leading-tight text-ink">{user?.name ?? "Guest"}</p>
                <p className="mt-1 truncate text-sm text-muted-foreground">{user?.email ?? "No email available"}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-semibold text-ink">
                  <Shield className="h-3.5 w-3.5" />
                  {user?.role ?? "unknown"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.section>

      <motion.section custom={2} variants={fadeUp} className="grid grid-cols-3 gap-2">
        <StatCard value={history.length} label="Total" />
        <StatCard value={sellableCount} label="Layak" tone="sage" />
        <StatCard value={rejectedCount} label="Tidak Layak" tone="terracotta" />
      </motion.section>

      {errorMessage ? <ErrorBanner message={errorMessage} onRetry={() => void loadStats()} /> : null}

      <motion.section custom={3} variants={fadeUp} className="space-y-3">
        <button
          type="button"
          onClick={() => navigate("/app/profile/edit")}
          className="flex w-full items-center justify-between rounded-2xl border-2 border-ink bg-white p-4 text-left shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
        >
          <span className="inline-flex items-center gap-3 font-semibold text-ink">
            <Pencil className="h-5 w-5 text-terracotta" />
            Edit Profile
          </span>
          <span className="text-ink/45">→</span>
        </button>

        <button
          type="button"
          onClick={() => navigate("/app/profile/password")}
          className="flex w-full items-center justify-between rounded-2xl border-2 border-ink bg-white p-4 text-left shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
        >
          <span className="inline-flex items-center gap-3 font-semibold text-ink">
            <KeyRound className="h-5 w-5 text-sage" />
            Change Password
          </span>
          <span className="text-ink/45">→</span>
        </button>

        <button
          type="button"
          onClick={() => navigate("/app/profile/delete")}
          className="flex w-full items-center justify-between rounded-2xl border-2 border-ink bg-white p-4 text-left shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
        >
          <span className="inline-flex items-center gap-3 font-semibold text-ink">
            <Trash2 className="h-5 w-5 text-rose" />
            Delete Account
          </span>
          <span className="text-ink/45">→</span>
        </button>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className="flex w-full items-center justify-between rounded-2xl border-2 border-ink bg-white p-4 text-left shadow-brutal-xs transition-all active:translate-x-[2px] active:translate-y-[2px]"
          >
            <span className="inline-flex items-center gap-3 font-semibold text-ink">
              <BarChart3 className="h-5 w-5 text-sage" />
              Buka Admin Dashboard
            </span>
            <span className="text-ink/45">→</span>
          </button>
        ) : null}

      </motion.section>

      <motion.div custom={4} variants={fadeUp}>
        <Button
          variant="destructive"
          className="h-12 w-full rounded-2xl border-2 border-ink bg-rose text-cream shadow-brutal-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          onClick={() => void handleLogout()}
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </Button>
      </motion.div>
    </motion.div>
  )
}
