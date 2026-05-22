export default function AuthBootstrapScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-3xl font-bold text-foreground">
        F
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">FOODQCHECK</h1>
        <p className="text-sm text-muted-foreground">Preparing your session...</p>
      </div>
    </div>
  )
}
