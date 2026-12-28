import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'

/** Writes an offline service worker that knows this build's exact files. */
function offline(): Plugin {
  return {
    name: 'stack-daily-offline', apply: 'build',
    generateBundle(_, bundle) {
      const files = ['./', ...Object.keys(bundle).filter(f => f !== 'index.html'), ...readdirSync('public')]
      const stamp = createHash('sha256')
      for (const f of Object.values(bundle)) stamp.update(f.type === 'chunk' ? f.code : f.source)
      const source = readFileSync('src/sw.template.js', 'utf8')
        .replace('__FILES__', JSON.stringify(files)).replace('__VERSION__', stamp.digest('hex').slice(0, 12))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig(({ mode, command }) => {
  const single = mode === 'single'
  // Only private builds and local dev may contain personal figures. A plain `build` never does.
  const personal = (single || mode === 'private' || (command === 'serve' && mode !== 'test')) && existsSync('personal/profile.json')
  return {
    base: './',
    preview: { allowedHosts: ['.ts.net'] }, // private Tailscale addresses
    plugins: [react(), ...(single ? [viteSingleFile(), { name: 'no-side-files', transformIndexHtml: (h: string) => h.replace(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\n?/g, '') }] : [offline()])],
    define: { __PROFILE__: personal ? readFileSync('personal/profile.json', 'utf8') : 'null', __SINGLE__: single },
    build: { outDir: single ? 'dist-single' : mode === 'private' ? 'dist-private' : 'dist', copyPublicDir: !single, emptyOutDir: true },
  }
})
