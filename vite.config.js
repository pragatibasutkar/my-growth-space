import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SINGLE_FILE_NAME = 'My-Growth-Space.html'
const logoDataUrl = () =>
  'data:image/svg+xml,' + encodeURIComponent(readFileSync(new URL('./public/logo.svg', import.meta.url), 'utf8'))

// Puts all the JavaScript and CSS inside the HTML page itself, so the whole app is
// one file you can double-click, email or copy to a phone. Used by `npm run build:single`.
function singleFilePlugin() {
  const escapeScript = (code) => code.replace(/<\/script/gi, '<\\/script')
  return {
    name: 'my-growth-space-single-file',
    enforce: 'post',
    generateBundle(_, bundle) {
      const page = bundle['index.html']
      let html = String(page.source)
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type === 'chunk') {
          html = html.replace(
            new RegExp(`<script type="module"[^>]*src="[^"]*${name}"[^>]*></script>`),
            () => `<script type="module">${escapeScript(file.code)}</script>`,
          )
          delete bundle[name]
        } else if (name.endsWith('.css')) {
          html = html.replace(new RegExp(`<link rel="stylesheet"[^>]*href="[^"]*${name}"[^>]*>`), () => `<style>${file.source}</style>`)
          delete bundle[name]
        }
      }
      // Icons: swap the separate icon files for the logo embedded in the page.
      html = html
        .replace(/\s*<link rel="(?:icon|apple-touch-icon)"[^>]*>/g, '')
        .replace('</title>', `</title>\n    <link rel="icon" type="image/svg+xml" href="${logoDataUrl()}" />`)
      page.source = html
      page.fileName = SINGLE_FILE_NAME
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Single-file version: one HTML file that opens straight from disk, no server needed.
  if (mode === 'single') {
    return {
      base: './',
      publicDir: false,
      plugins: [react(), tailwindcss(), singleFilePlugin()],
      resolve: {
        alias: {
          'virtual:pwa-register/react': fileURLToPath(new URL('./src/singlefile/pwa-register-stub.js', import.meta.url)),
        },
      },
      define: { 'import.meta.env.VITE_LOGO_URL': JSON.stringify(logoDataUrl()) },
      build: {
        outDir: 'standalone',
        emptyOutDir: true,
        assetsInlineLimit: 100_000_000,
        cssCodeSplit: false,
        modulePreload: false,
      },
    }
  }

  return {
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Ask before switching to a new version, so nobody loses something they're typing.
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'logo.svg'],
      manifest: {
        id: '/',
        name: 'My Growth Space',
        short_name: 'Growth Space',
        description: 'Your calm corner for goals, habits, journaling and mood tracking.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#e0d4fc',
        background_color: '#fffdf8',
        categories: ['lifestyle', 'productivity', 'health'],
        lang: 'en',
        prefer_related_applications: false,
        // Shown in Android's richer "Install app" sheet (and on desktop Chrome).
        screenshots: [
          {
            src: 'screenshots/dashboard-mobile.jpg',
            sizes: '424x917',
            type: 'image/jpeg',
            form_factor: 'narrow',
            label: 'Your day at a glance: habits, mood and goals',
          },
          {
            src: 'screenshots/dashboard-desktop.jpg',
            sizes: '800x500',
            type: 'image/jpeg',
            form_factor: 'wide',
            label: 'My Growth Space dashboard on a larger screen',
          },
        ],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Long-press the app icon on Android to jump straight to these.
        shortcuts: [
          { name: 'Check in mood', short_name: 'Mood', url: '/mood', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Write in journal', short_name: 'Journal', url: '/journal', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Today’s habits', short_name: 'Habits', url: '/habits', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        // Save the whole app on the device so it opens without internet.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Any page (e.g. /mood) opens the app offline.
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // The Poppins font from Google Fonts — keep a copy so it still looks right offline.
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  }
})
