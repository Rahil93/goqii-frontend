import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Headers for the dev and preview servers. The production web server must send
// the same ones (plus CSP `frame-ancestors 'none'`, which a <meta> tag can't set).
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

const apiOrigin = (baseUrl) => {
  try {
    return baseUrl ? new URL(baseUrl).origin : null
  } catch {
    return null // relative URL such as /api: same origin
  }
}

/**
 * Injects a Content-Security-Policy <meta> into the production build only:
 * the dev server needs an inline React Refresh preamble that a strict CSP blocks.
 * `style-src 'unsafe-inline'` is required by antd's CSS-in-JS.
 */
const cspPlugin = (env) => ({
  name: 'goqii-csp',
  apply: 'build',
  transformIndexHtml() {
    const connectSrc = ["'self'", apiOrigin(env.VITE_API_BASE_URL)].filter(Boolean).join(' ')
    const policy = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self' data:",
      `connect-src ${connectSrc}`,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ')

    return [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ]
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix: also load non-VITE_ vars (API_PROXY_TARGET), which are used here only
  // and never exposed to client code.
  const env = loadEnv(mode, process.cwd(), '')
  const apiProxy = {
    '/api': {
      target: env.API_PROXY_TARGET || 'http://goqii.test',
      changeOrigin: true,
    },
  }

  return {
    plugins: [react(), cspPlugin(env)],
    server: {
      headers: SECURITY_HEADERS,
      // The CakePHP API (served by Laragon) sends no CORS headers, so proxy it in dev.
      proxy: apiProxy,
    },
    preview: {
      headers: SECURITY_HEADERS,
      proxy: apiProxy,
    },
  }
})
