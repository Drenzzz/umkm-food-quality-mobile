import { Component, type ReactNode } from "react"


type RootErrorBoundaryProps = {
  children: ReactNode
}

type RootErrorBoundaryState = {
  error: Error | null
}


export default class RootErrorBoundary extends Component<RootErrorBoundaryProps, RootErrorBoundaryState> {
  state: RootErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): RootErrorBoundaryState {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col justify-center bg-cream p-6 text-ink">
          <div className="rounded-[2rem] border-2 border-ink bg-white p-5 shadow-brutal-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Startup Error</p>
            <h1 className="mt-2 font-serif text-3xl text-ink">Aplikasi gagal dibuka</h1>
            <pre className="mt-4 whitespace-pre-wrap break-words rounded-2xl bg-cream p-3 font-mono text-xs text-ink">
              {this.state.error.message}
            </pre>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
