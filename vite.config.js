import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const anthropicKey = env.ANTHROPIC_KEY || env.VITE_ANTHROPIC_KEY
  const hasAnthropicKey = Boolean(
    anthropicKey &&
    !anthropicKey.includes('your-') &&
    anthropicKey !== 'sk-ant-your-key-here'
  )

  return {
    plugins: [react()],
    define: {
      __HAS_ANTHROPIC_PROXY_KEY__: JSON.stringify(hasAnthropicKey)
    },
    server: {
      proxy: {
        '/api/anthropic': {
          target: 'https://api.anthropic.com',
          changeOrigin: true,
          secure: true,
          rewrite: path => path.replace(/^\/api\/anthropic/, '/v1'),
          configure: proxy => {
            proxy.on('proxyReq', proxyReq => {
              if (anthropicKey) proxyReq.setHeader('x-api-key', anthropicKey)
              proxyReq.setHeader('anthropic-version', '2023-06-01')
              proxyReq.setHeader('anthropic-dangerous-direct-browser-access', 'true')
            })
          }
        }
      }
    },
    optimizeDeps: {
      exclude: ['pdfjs-dist']
    }
  }
})
