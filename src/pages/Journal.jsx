import { useState } from 'react'
import { Search, BookHeart, CalendarDays, PenLine, Pencil, Trash2 } from 'lucide-react'
import JournalEditor from '../components/JournalEditor.jsx'
import useJournal, { wordCount } from '../hooks/useJournal.js'
import { moods, journalTags } from '../data/sample.js'
import { dateKey, daysAgo } from '../utils/date.js'

function Summary({ icon: Icon, label, value, tint }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-[var(--radius-card)] bg-white/80 p-3 shadow-sm ring-1 ring-lavender-100 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className={`rounded-xl p-2 sm:p-2.5 ${tint}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xl font-semibold leading-tight">{value}</p>
        <p className="text-xs text-ink/60">{label}</p>
      </div>
    </div>
  )
}

function EntryCard({ entry, onEdit, onDelete }) {
  const [open, setOpen] = useState(false)
  const d = new Date(entry.date)
  const mood = moods.find((m) => m.value === entry.mood)
  const long = entry.text.length > 220

  return (
    <article className="rounded-[var(--radius-card)] bg-white/85 p-5 shadow-sm ring-1 ring-lavender-100">
      <div className="flex items-start gap-3">
        <div className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-lavender-50 py-1.5">
          <span className="text-[10px] font-medium uppercase text-lavender-500">{d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
          <span className="text-lg font-semibold leading-tight text-lavender-700">{d.getDate()}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <h3 className="flex-1 font-semibold leading-snug">{entry.title || 'Untitled entry'}</h3>
            {mood && <span title={mood.label} className="text-xl leading-none">{mood.emoji}</span>}
          </div>
          <p className="mt-0.5 text-xs text-ink/50">
            {d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })} · {wordCount(entry.text)} words
            {entry.editedAt && ' · edited'}
          </p>
        </div>
      </div>

      <p className={`mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/80 ${open ? '' : 'line-clamp-4'}`}>{entry.text}</p>
      {long && (
        <button onClick={() => setOpen((o) => !o)} className="mt-1 text-xs font-medium text-lavender-600 hover:text-lavender-700">
          {open ? 'Show less' : 'Read more'}
        </button>
      )}

      <div className="mt-3 flex items-center gap-1.5 border-t border-lavender-50 pt-3">
        <div className="flex flex-1 flex-wrap gap-1.5">
          {entry.tags.map((t) => (
            <span key={t} className="rounded-full bg-blush-50 px-2 py-0.5 text-[11px] font-medium text-blush-600">#{t}</span>
          ))}
        </div>
        <button onClick={() => onEdit(entry)} className="rounded-lg p-1.5 text-ink/40 hover:bg-cream-100 hover:text-ink" aria-label="Edit entry">
          <Pencil className="h-4 w-4" />
        </button>
        <button onClick={() => onDelete(entry)} className="rounded-lg p-1.5 text-ink/40 hover:bg-blush-50 hover:text-blush-600" aria-label="Delete entry">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}

export default function Journal() {
  const { entries, addEntry, saveEntry, deleteEntry } = useJournal()
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('All')

  // Stats
  const now = new Date()
  const thisMonth = entries.filter((e) => {
    const d = new Date(e.date)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length
  const entryDays = new Set(entries.map((e) => dateKey(new Date(e.date))))
  let streak = 0
  for (let i = 0; i < 366; i++) {
    if (entryDays.has(dateKey(daysAgo(i)))) streak++
    else if (i > 0) break
  }

  // Search + filter, then group by month.
  const q = query.trim().toLowerCase()
  const shown = entries.filter(
    (e) => (tag === 'All' || e.tags.includes(tag)) && (!q || e.title.toLowerCase().includes(q) || e.text.toLowerCase().includes(q)),
  )
  const groups = []
  for (const e of shown) {
    const label = new Date(e.date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    const last = groups[groups.length - 1]
    if (last?.label === label) last.items.push(e)
    else groups.push({ label, items: [e] })
  }

  const startEdit = (entry) => {
    setEditing(entry)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = (entry) => {
    if (window.confirm(`Delete "${entry.title || 'this entry'}"? This can't be undone.`)) {
      deleteEntry(entry.id)
      if (editing?.id === entry.id) setEditing(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-lavender-700 sm:text-3xl">Journal 📔</h1>
        <p className="mt-1 text-ink/70">A quiet place for your thoughts, wins and lessons.</p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
        <Summary icon={BookHeart} label="Entries" value={entries.length} tint="bg-lavender-100 text-lavender-600" />
        <Summary icon={CalendarDays} label="This month" value={thisMonth} tint="bg-blush-100 text-blush-500" />
        <Summary icon={PenLine} label="Day streak" value={`${streak}d`} tint="bg-cream-200 text-lavender-700" />
      </div>

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-5">
        <div className="min-w-0 lg:sticky lg:top-6 lg:col-span-2">
          <JournalEditor
            key={editing?.id ?? 'new'}
            entry={editing}
            onSave={(fields) => {
              if (editing) {
                saveEntry(editing.id, fields)
                setEditing(null)
              } else addEntry(fields)
            }}
            onCancel={() => setEditing(null)}
          />
        </div>

        <div className="min-w-0 lg:col-span-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your entries…"
              aria-label="Search entries"
              className="w-full rounded-xl border border-lavender-100 bg-white/85 py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100"
            />
          </div>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {['All', ...journalTags].map((t) => (
              <button
                key={t}
                onClick={() => setTag(t)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  tag === t ? 'bg-lavender-500 text-white shadow-sm' : 'bg-white/80 text-ink/70 ring-1 ring-lavender-100 hover:bg-lavender-50'
                }`}
              >
                {t === 'All' ? t : `#${t}`}
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <div className="mt-5 rounded-[var(--radius-card)] bg-white/70 p-10 text-center ring-1 ring-lavender-100">
              <p className="text-4xl">{entries.length ? '🔍' : '📝'}</p>
              <p className="mt-3 font-medium">{entries.length ? 'No entries match' : 'Your journal is empty'}</p>
              <p className="mt-1 text-sm text-ink/60">
                {entries.length ? 'Try a different word or tag.' : 'Write your first entry — even one sentence counts.'}
              </p>
            </div>
          ) : (
            groups.map((g) => (
              <section key={g.label} className="mt-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/50">{g.label}</h2>
                <div className="space-y-3">
                  {g.items.map((e) => (
                    <EntryCard key={e.id} entry={e} onEdit={startEdit} onDelete={remove} />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
