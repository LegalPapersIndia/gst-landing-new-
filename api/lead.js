import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Sirf local dev ke liye: /api/lead ko api/lead.js se serve karta hai
const localApi = () => ({
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api/lead', async (req, res) => {
      let raw = ''
      for await (const chunk of req) raw += chunk

      try {
        req.body = raw ? JSON.parse(raw) : {}
      } catch {
        req.body = null
      }

      res.status = (code) => {
        res.statusCode = code
        return res
      }
      res.json = (obj) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(obj))
        return res
      }

      const { default: handler } = await server.ssrLoadModule('/api/lead.js')
      await handler(req, res)
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApi()],
})