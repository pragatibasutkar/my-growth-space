import { useState } from 'react'
import { Check, Trash2 } from 'lucide-react'
import { moods, feelings, moodFactors } from '../data/sample.js'

const chip = (on) =>
  `rounded-full px-3 py-1 text-xs font-medium transition ${
    on ? 'bg-lavender-500 text-white' : 'bg-lavender-50 text-lavender-700 hover:bg-lavender-100'
  }`

// Check-in form for one day. The parent gives it a `key` so it resets when the day changes.
export default function MoodCheckIn({ dayLabel, isToday, entry, onSave, onClear }) {
  const [value, setValue] = useState(entry?.value ?? null)
  const [picked, setPicked] = useState(entry?.feelings ?? [])
  const [factors, setFactors] = useState(entry?.factors ?? [])
  const [note, setNote] = useState(entry?.note ?? '')
  const [saved, setSaved] = useState(false)

  const toggle = (list, setList, item) => setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

  const submit = (e) => {
    e.preventDefault()
    if (!value) return
    onSave({ value, feelings: picked, factors, note: note.trim() })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <form onSubmit={submit} className="rounded-[var(--radius-card)] bg-white/85 p-5 shadow-sm ring-1 ring-lavender-100 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">{isToday ? 'How are you feeling today?' : 'Check-in'}</h2>
          <p className="text-xs text-ink/50">{dayLabel}</p>
        </div>
        {entry && (
          <button
            type="button"
            onClick={() => window.confirm('Remove this check-in?') && onClear()}
            className="rounded-lg p-1.5 text-ink/40 hover:bg-blush-50 hover:text-blush-600"
            aria-label="Remove check-in"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-4 flex justify-between gap-1">
        {moods.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => setValue(m.value)}
            aria-pressed={value === m.value}
            aria-label={m.label}
            className={`flex flex-1 flex-col items-center rounded-2xl py-2 text-3xl transition ${
              value === m.value ? 'scale-105 bg-blush-100 ring-2 ring-blush-300' : 'hover:bg-cream-100'
            }`}
          >
            {m.emoji}
            <span className="mt-1 text-[10px] text-ink/60">{m.label}</span>
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm font-medium">Which words fit?</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {feelings.map((f) => (
          <button key={f} type="button" onClick={() => toggle(picked, setPicked, f)} aria-pressed={picked.includes(f)} className={chip(picked.includes(f))}>
            {f}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm font-medium">What affected your mood?</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {moodFactors.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => toggle(factors, setFactors, f.label)}
            aria-pressed={factors.includes(f.label)}
            className={chip(factors.includes(f.label))}
          >
            {f.emoji} {f.label}
          </button>
        ))}
      </div>

      <label className="mt-5 block text-sm font-medium">
        Anything on your mind? <span className="font-normal text-ink/50">(optional)</span>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="A few words about your day…"
          className="mt-1.5 w-full resize-none rounded-xl border border-lavender-100 bg-cream-50 p-3 text-sm outline-none transition placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100"
        />
      </label>

      <button
        type="submit"
        disabled={!value}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-lavender-500 py-2.5 text-sm font-medium text-white transition hover:bg-lavender-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {saved ? <><Check className="h-4 w-4" /> Saved</> : entry ? 'Update check-in' : 'Save check-in'}
      </button>
      {!value && <p className="mt-2 text-center text-xs text-ink/50">Pick a mood to save.</p>}
    </form>
  )
}
