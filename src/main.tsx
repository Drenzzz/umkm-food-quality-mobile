import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { attachScrollBoost, initPerfMode } from './lib/perf-mode'

const rootElement = document.getElementById('root')

if (rootElement) {
  initPerfMode()

  rootElement.innerHTML = `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4eadb;color:#1b1b1b;font-family:system-ui,sans-serif;text-align:center;padding:24px">
      <div>
        <div style="margin:0 auto 12px;width:48px;height:48px;border:2px solid #1b1b1b;background:#b94231;color:#f4eadb;display:grid;place-items:center;font:italic 24px serif;box-shadow:3px 3px 0 #1b1b1b">F</div>
        <strong>FoodQCheck</strong>
        <p style="margin:6px 0 0;color:#777;font-size:14px">Memuat aplikasi...</p>
      </div>
    </div>
  `

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

  attachScrollBoost()
}
