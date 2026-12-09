import { useState } from 'react'
import { Shuffle, X } from 'lucide-react'
import { moods, journalTags, journalPrompts } from '../data/sample.js'
import { wordCount } from '../hooks/useJournal.js'

const dayOfYear = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)

// The writing box. Used for both new entries and editing an old one.
// The parent gives it a `key` so it starts fresh when switching entries.
export default function JournalEditor({ entry, onSave, onCancel }) {
  const [title, setTitle] = useState(entry?.title ?? '')
  const [text, setText] = useState(entry?.text ?? '')
  const [mood, setMood] = useState(entry?.mood ?? null)
  const [tags, setTags] = useState(entry?.tags ?? [])
  const [promptIndex, setPromptIndex] = useState(() => dayOfYear() % journalPrompts.length)
  const prompt = journalPrompts[promptIndex]

  const toggleTag = (t) => setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSave({ title: title.trim(), text: text.trim(), mood, tags })
    if (!entry) {
      setTitle('')
      setText('')
      setMood(null)
      setTags([])
    }
  }

  return (
    <form onSubmit={submit} className="rounded-[var(--radius-card)] bg-white/85 p-5 shadow-sm ring-1 ring-lavender-100 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{entry ? 'Edit entry ✏️' : 'Write today ✍️'}</h2>
        {entry && (
          <button type="button" onClick={onCancel} className="rounded-full p-1.5 text-ink/50 hover:bg-cream-100" aria-label="Cancel editing">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {!entry && (
        <div className="mb-4 rounded-2xl bg-gradient-to-br from-lavender-100 to-blush-100 p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-lavender-600">Prompt</p>
            <button
              type="button"
              onClick={() => setPromptIndex((i) => (i + 1) % journalPrompts.length)}
              className="flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-xs text-lavender-600 hover:bg-white/60"
            >
              <Shuffle className="h-3.5 w-3.5" /> New prompt
            </button>
          </div>
          <p className="mt-1 font-medium text-lavender-700">{prompt}</p>
          {!title && (
            <button type="button" onClick={() => setTitle(prompt)} className="mt-2 text-xs text-ink/60 underline decoration-dotted hover:text-ink">
              Use as title
            </button>
          )}
        </div>
      )}

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title (optional)"
        className="w-full rounded-xl border border-lavender-100 bg-cream-50 px-3 py-2.5 text-sm font-medium outline-none transition placeholder:font-normal placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100"
      />
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={entry ? 8 : 7}
        placeholder="Let your thoughts flow… there's no wrong way to write."
        aria-label="Journal entry"
        className="mt-3 w-full resize-y rounded-xl border border-lavender-100 bg-cream-50 p-3 text-sm leading-relaxed outline-none transition placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100"
      />
      <p className="mt-1 text-right text-[11px] text-ink/40">{wordCount(text)} words</p>

      <p className="mt-2 text-sm font-medium">How are you feeling?</p>
      <div className="mt-2 flex gap-1">
        {moods.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => setMood(mood === m.value ? null : m.value)}
            aria-pressed={mood === m.value}
            title={m.label}
            className={`flex-1 rounded-xl py-1.5 text-xl transition ${mood === m.value ? 'bg-blush-100 ring-2 ring-blush-300' : 'hover:bg-cream-100'}`}
          >
            {m.emoji}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm font-medium">Tags</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {journalTags.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => toggleTag(t)}
            aria-pressed={tags.includes(t)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              tags.includes(t) ? 'bg-lavender-500 text-white' : 'bg-lavender-50 text-lavender-700 hover:bg-lavender-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-5 flex gap-3">
        {entry && (
          <button type="button" onClick={onCancel} className="flex-1 rounded-xl bg-cream-100 py-2.5 text-sm font-medium text-ink/70 hover:bg-cream-200">
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!text.trim()}
          className="flex-1 rounded-xl bg-lavender-500 py-2.5 text-sm font-medium text-white transition hover:bg-lavender-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {entry ? 'Save changes' : 'Save entry'}
        </button>
      </div>
    </form>
  )
}
