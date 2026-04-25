import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function serveStoragePlugin() {
  return {
    name: 'serve-storage',
    configureServer(server) {
      server.middlewares.use('/storage', (req, res, next) => {
        const filePath = path.join(__dirname, '..', 'storage', decodeURIComponent(req.url))

        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          return next()
        }

        const ext = path.extname(filePath).toLowerCase()
        const mimeTypes = {
          '.png': 'image/png',
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.gif': 'image/gif',
          '.webp': 'image/webp',
          '.svg': 'image/svg+xml',
        }

        res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream')
        fs.createReadStream(filePath).pipe(res)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveStoragePlugin()],
  server: {
    fs: {
      allow: [
        // Allow serving files from the project root (frontend/)
        '.',
        // Allow serving files from the parent directory (where storage/ lives)
        '..',
      ],
    },
  },
})
