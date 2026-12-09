import useLocalStorage from './useLocalStorage.js'
import { newId } from './useGoals.js'

// Journal entries, newest first, saved in the browser.
// Each entry: { id, date (ISO string), title, text, mood (1–5 or null), tags: [] }
export default function useJournal() {
  const [raw, setEntries] = useLocalStorage('mgs-journal', [])

  // Entries saved by the first dashboard version only had { date, text } — fill in the rest.
  const entries = raw.map((e) => ({ title: '', mood: null, tags: [], ...e, id: e.id ?? e.date }))

  return {
    entries,
    addEntry: (fields) =>
      setEntries((prev) => [{ title: '', mood: null, tags: [], ...fields, id: newId(), date: new Date().toISOString() }, ...prev]),
    saveEntry: (id, fields) =>
      setEntries((prev) => prev.map((e) => ((e.id ?? e.date) === id ? { ...e, ...fields, id, editedAt: new Date().toISOString() } : e))),
    deleteEntry: (id) => setEntries((prev) => prev.filter((e) => (e.id ?? e.date) !== id)),
  }
}

export const wordCount = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0)
