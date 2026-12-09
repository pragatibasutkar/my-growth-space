import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { habitEmojis } from '../data/sample.js'

// Pop-up form for adding or editing a habit.
export default function HabitForm({ habit, onSave, onClose }) {
  const [label, setLabel] = useState(habit?.label ?? '')
  const [emoji, setEmoji] = useState(habit?.emoji ?? habitEmojis[0])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = (e) => {
    e.preventDefault()
    if (label.trim()) onSave({ label: label.trim(), emoji })
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-ink/30 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-form-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:max-w-md sm:rounded-3xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="habit-form-title" className="text-xl font-semibold text-lavender-700">
            {habit ? 'Edit habit' : 'New habit'} {emoji}
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-ink/50 hover:bg-cream-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="block text-sm font-medium">
          What small thing will you do each day?
          <input
            autoFocus
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Stretch for 5 minutes"
            className="mt-1.5 w-full rounded-xl border border-lavender-100 bg-cream-50 px-3 py-2.5 text-sm outline-none transition placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100"
          />
        </label>

        <p className="mt-4 text-sm font-medium">Pick an icon</p>
        <div className="mt-2 grid grid-cols-6 gap-2 sm:grid-cols-9">
          {habitEmojis.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => setEmoji(em)}
              aria-label={`Use ${em}`}
              aria-pressed={emoji === em}
              className={`aspect-square rounded-xl text-xl transition ${
                emoji === em ? 'bg-lavender-100 ring-2 ring-lavender-400' : 'bg-cream-50 hover:bg-blush-50'
              }`}
            >
              {em}
            </button>
          ))}
        </div>

        <p className="mt-4 rounded-xl bg-blush-50 p-3 text-xs text-ink/70">
          💡 Tip: make it so small it feels easy. You can always do more!
        </p>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl bg-cream-100 py-2.5 text-sm font-medium text-ink/70 hover:bg-cream-200">
            Cancel
          </button>
          <button type="submit" disabled={!label.trim()} className="flex-1 rounded-xl bg-lavender-500 py-2.5 text-sm font-medium text-white hover:bg-lavender-600 disabled:opacity-40">
            {habit ? 'Save changes' : 'Add habit'}
          </button>
        </div>
      </form>
    </div>
  )
}
