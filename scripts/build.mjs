/**
 * Build script (ESM)
 * -----------------------------------------------------
 * - Cleans dist
 * - Builds Tailwind CSS (src/shadcn.css -> dist/shadcn.css)
 * - Bundles React app via esbuild to dist/assets/app.js
 * - Emits a minimal index.html that mounts #app and引入 CSS/JS
 * - Dev: 默认仅构建退出（本在线环境会自动刷新预览）
 */

import { rmSync, mkdirSync, writeFileSync, existsSync } from 'fs'
import { execSync } from 'child_process'
import esbuild from 'esbuild'
import path from 'path'
import url from 'url'

/** Resolve __dirname (ESM) */
const __filename = url.fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/** Paths */
const root = path.resolve(__dirname, '..')
const srcDir = path.join(root, 'src')
const distDir = path.join(root, 'dist')

/** Mode */
const isProd = process.argv.includes('--production')

/** Clean dist */
try {
  rmSync(distDir, { recursive: true, force: true })
} catch {}
mkdirSync(distDir, { recursive: true })
mkdirSync(path.join(distDir, 'assets'), { recursive: true })

/** Build tailwind (requires devDependency tailwindcss) */
try {
  const inCss = path.join(srcDir, 'shadcn.css')
  const outCss = path.join(distDir, 'shadcn.css')
  const cmd = `npx tailwindcss -i "${inCss}" -o "${outCss}" ${isProd ? '--minify' : ''}`
  execSync(cmd, { stdio: 'inherit', cwd: root })
} catch (e) {
  console.error('[tailwind] build failed:', e?.message || e)
}

/** Bundle with esbuild */
await esbuild.build({
  entryPoints: [path.join(srcDir, 'main.tsx')],
  bundle: true,
  format: 'esm',
  sourcemap: !isProd,
  minify: isProd,
  outfile: path.join(distDir, 'assets', 'app.js'),
  define: {
    'process.env.NODE_ENV': JSON.stringify(isProd ? 'production' : 'development'),
  },
  loader: {
    '.png': 'file',
    '.jpg': 'file',
    '.jpeg': 'file',
    '.svg': 'file',
  },
  jsx: 'automatic',
  target: ['es2020'],
})

/** Emit index.html */
const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>BetX</title>
    <link rel="stylesheet" href="/shadcn.css" />
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/assets/app.js"></script>
  </body>
</html>
`
writeFileSync(path.join(distDir, 'index.html'), html, 'utf8')

/** Dev tip */
if (!isProd) {
  console.log('[build] done')
  console.log('Tip: In Docker, web will be served by scripts/static-server.mjs on :8080.')
}
