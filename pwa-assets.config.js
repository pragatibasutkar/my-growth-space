import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config'

// Turns public/logo.svg into all the app icon sizes phones and browsers need.
// Run again after changing the logo:  npm run generate-icons
const fill = { background: '#ddc3f0' }

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    // Android may crop icons into circles or squircles — no padding keeps the gradient edge-to-edge.
    maskable: { ...preset.maskable, padding: 0, resizeOptions: fill },
    apple: { ...preset.apple, padding: 0, resizeOptions: fill },
  },
  images: ['public/logo.svg'],
})
