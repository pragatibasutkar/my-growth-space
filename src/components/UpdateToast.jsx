import { useRegisterSW } from 'virtual:pwa-register/react'
import { RefreshCw, WifiOff, X } from 'lucide-react'

// Small notice in the corner:
// - "Ready to use offline" the first time the app is saved on the device
// - "New version available" when an update has downloaded
export default function UpdateToast() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!offlineReady && !needRefresh) return null

  const close = () => {
    setOfflineReady(false)
    setNeedRefresh(false)
  }

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-24 z-40 mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-white p-4 shadow-lg ring-1 ring-lavender-200 md:bottom-6 md:left-auto md:right-6 md:mx-0"
    >
      <span className="rounded-xl bg-lavender-100 p-2 text-lavender-600">
        {needRefresh ? <RefreshCw className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
      </span>
      <p className="flex-1 text-sm">
        {needRefresh ? 'A new version of My Growth Space is ready ✨' : 'Ready to use offline 🌱'}
      </p>
      {needRefresh && (
        <button
          onClick={() => updateServiceWorker(true)}
          className="rounded-lg bg-lavender-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-lavender-600"
        >
          Refresh
        </button>
      )}
      <button onClick={close} className="rounded-lg p-1 text-ink/40 hover:bg-cream-100 hover:text-ink" aria-label="Dismiss">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
