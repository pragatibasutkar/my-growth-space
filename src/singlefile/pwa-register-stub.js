// Used only by the single-file build (npm run build:single).
// A page opened straight from a file can't use a service worker, so the
// "ready offline / new version" toast simply stays hidden.
export function useRegisterSW() {
  const off = [false, () => {}]
  return { offlineReady: off, needRefresh: off, updateServiceWorker: () => {} }
}
