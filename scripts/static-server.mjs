/**
 * Static SPA Server (Node ESM, zero deps)
 * -----------------------------------------------------
 * Serves ./dist as static files. Unknown paths fallback to /index.html (SPA).
 * Used by Docker web image and optionally local dev.
 */

import http from 'http'
import fs from 'fs'
import path from 'path'
import url from 'url'

/** resolve __dirname */
const __filename = url.fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/** Config */
const PORT = Number(process.env.PORT || 8080)
const ROOT = path.resolve(__dirname, '..', 'dist')

/** Content types */
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
}

/** Serve */
const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', `http://${req.headers.host}`)
  let pathname = decodeURIComponent(parsed.pathname)
  if (pathname.endsWith('/')) pathname += 'index.html'

  let filePath = path.join(ROOT, pathname)
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403)
    return res.end('Forbidden')
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // SPA fallback
      filePath = path.join(ROOT, 'index.html')
    }
    fs.readFile(filePath, (e, buf) => {
      if (e) {
        res.writeHead(404)
        return res.end('Not Found')
      }
      const ext = path.extname(filePath).toLowerCase()
      const type = TYPES[ext] || 'application/octet-stream'
      res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache' })
      res.end(buf)
    })
  })
})

server.listen(PORT, () => {
  console.log(`[static] Serving ${ROOT} on http://localhost:${PORT}`)
})
