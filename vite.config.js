import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const MEDIA_FOLDERS = ['images', 'portraits', 'video']

/**
 * Exposes `virtual:media`, the list of files that really exist in public/images,
 * public/portraits and public/video. Components use it to show a placeholder
 * instead of requesting a missing file. Drop a file in and the dev page reloads.
 */
function mediaManifest() {
  const id = 'virtual:media'
  const resolvedId = `\0${id}`
  let root = process.cwd()

  const list = () =>
    MEDIA_FOLDERS.flatMap((folder) => {
      try {
        return readdirSync(join(root, 'public', folder)).map((file) => `/${folder}/${file}`)
      } catch {
        return []
      }
    })

  return {
    name: 'lumen-media-manifest',
    configResolved(config) {
      root = config.root
    },
    resolveId: (source) => (source === id ? resolvedId : undefined),
    load: (source) => (source === resolvedId ? `export default ${JSON.stringify(list())}` : undefined),
    configureServer(server) {
      const publicDir = resolve(root, 'public')
      const refresh = (file) => {
        if (!resolve(file).startsWith(publicDir)) return
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), mediaManifest()],
  build: {
    chunkSizeWarningLimit: 950, // three.js alone; lazy-loaded, never in the first load
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (/node_modules[\\/](three|@react-three)[\\/]/.test(id)) return 'three'
          if (/node_modules[\\/](framer-motion|motion-dom|motion-utils|lenis)[\\/]/.test(id)) return 'motion'
          if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) return 'react'
          return undefined
        },
      },
    },
  },
})
