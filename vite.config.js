import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleParse } from './server/parse.js'

// Vite serves the app while we develop (`npm run dev`) and bundles it for
// Vercel (`npm run build`). Vitest reads the same file, so tests need no
// separate setup.
export default defineConfig(({ mode }) => {
  // Read .env, including variables without the VITE_ prefix. Only this
  // config (which runs in Node, not the browser) sees GROQ_API_KEY.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), localApi(env.GROQ_API_KEY)],
  }
})

// On Vercel, /api/parse is a server function (api/parse.js). Locally there
// is no Vercel, so this small plugin answers the same URL with the same
// handler. That way `npm run dev` runs the whole app, AI helper included,
// without installing the Vercel CLI. It is only used by the dev server.
function localApi(apiKey) {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/parse', async (req, res) => {
        // Node gives us its own request object; the handler expects the
        // standard web Request (the same one Vercel passes), so convert it.
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const request = new Request(`http://localhost${req.originalUrl}`, {
          method: req.method,
          headers: { 'Content-Type': req.headers['content-type'] ?? 'application/json' },
          body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
        })

        const response = await handleParse(request, { apiKey })
        res.statusCode = response.status
        res.setHeader('Content-Type', 'application/json')
        res.end(await response.text())
      })
    },
  }
}
