import useLocalStorage from './useLocalStorage.js'

// The first dashboard version saved just a number per day; newer check-ins save an object.
const normalize = (v) => {
  if (v == null) return null
  if (typeof v === 'number') return { value: v, feelings: [], factors: [], note: '' }
  return { feelings: [], factors: [], note: '', ...v }
}

// Daily mood check-ins, saved in the browser.
// Looks like { "2026-12-09": { value: 4, feelings: ["Calm"], factors: ["Sleep"], note: "…" } }
export default function useMood() {
  const [raw, setRaw] = useLocalStorage('mgs-mood', {})

  const entryFor = (key) => normalize(raw[key])
  const saveEntry = (key, fields) => setRaw((prev) => ({ ...prev, [key]: { ...normalize(prev[key]), ...fields } }))

  return {
    entryFor,
    moodOf: (key) => entryFor(key)?.value ?? null,
    saveEntry,
    setMood: (key, value) => saveEntry(key, { value }),
    clearEntry: (key) =>
      setRaw((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      }),
    // All check-ins as a list, oldest first.
    entries: Object.keys(raw)
      .sort()
      .map((key) => ({ key, ...normalize(raw[key]) })),
  }
}
