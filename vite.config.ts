import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    modulePreload: {
      polyfill: false,
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('react') || id.includes('scheduler') || id.includes('react-router-dom')) {
            return 'react-vendor'
          }
          if (id.includes('motion')) return 'motion-vendor'
          if (id.includes('@capacitor')) return 'capacitor-vendor'
          if (id.includes('recharts')) return 'chart-vendor'
          if (id.includes('@base-ui/react') || id.includes('lucide-react') || id.includes('sonner')) {
            return 'ui-vendor'
          }
          return 'vendor'
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
