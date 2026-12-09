import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { routineEmojis, routineDurations, weekdayChips } from '../data/sample.js'
import { formatDuration } from '../hooks/useRoutine.js'

const inputClass =
  'mt-1.5 w-full rounded-xl border border-lavender-100 bg-cream-50 px-3 py-2.5 text-sm outline-none transition placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100'

// Pop-up form for adding or editing one routine step.
export default function RoutineForm({ item, defaultDay, onSave, onClose }) {
  const [label, setLabel] = useState(item?.label ?? '')
  const [emoji, setEmoji] = useState(item?.emoji ?? routineEmojis[0])
  const [time, setTime] = useState(item?.time ?? '08:00')
  const [duration, setDuration] = useState(item?.duration ?? 15)
  // Empty list = every day.
  const [days, setDays] = useState(item?.days ?? [])
  const [everyDay, setEveryDay] = useState(!item || item.days.length === 0)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const toggleDay = (d) => setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))

  const chooseSpecificDays = () => {
    setEveryDay(false)
    if (!days.length && defaultDay !== undefined) setDays([defaultDay])
  }

  const valid = label.trim() && time && (everyDay || days.length > 0)

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return
    onSave({ label: label.trim(), emoji, time, duration: Number(duration), days: everyDay ? [] : [...days].sort() })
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
        aria-labelledby="routine-form-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:max-w-md sm:rounded-3xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="routine-form-title" className="text-xl font-semibold text-lavender-700">
            {item ? 'Edit routine step' : 'Add to routine'} {emoji}
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-ink/50 hover:bg-cream-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="block text-sm font-medium">
          What do you do?
          <input autoFocus required value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Morning walk" className={inputClass} />
        </label>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">
            Start time
            <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm font-medium">
            How long?
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className={inputClass}>
              {routineDurations.map((d) => (
                <option key={d} value={d}>
                  {d ? formatDuration(d) : 'Just a moment'}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="mt-4 text-sm font-medium">Which days?</p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setEveryDay(true)}
            aria-pressed={everyDay}
            className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${everyDay ? 'bg-lavender-500 text-white' : 'bg-lavender-50 text-lavender-700 hover:bg-lavender-100'}`}
          >
            Every day
          </button>
          <button
            type="button"
            onClick={chooseSpecificDays}
            aria-pressed={!everyDay}
            className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${!everyDay ? 'bg-lavender-500 text-white' : 'bg-lavender-50 text-lavender-700 hover:bg-lavender-100'}`}
          >
            Choose days
          </button>
        </div>
        {!everyDay && (
          <>
            <div className="mt-2 grid grid-cols-7 gap-1.5">
              {weekdayChips.map((w) => (
                <button
                  key={w.day}
                  type="button"
                  onClick={() => toggleDay(w.day)}
                  aria-pressed={days.includes(w.day)}
                  aria-label={w.label}
                  className={`rounded-lg py-2 text-xs font-medium transition ${
                    days.includes(w.day) ? 'bg-blush-300 text-white' : 'bg-cream-100 text-ink/60 hover:bg-blush-50'
                  }`}
                >
                  {w.label.slice(0, 2)}
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2 text-xs">
              <button type="button" onClick={() => setDays([1, 2, 3, 4, 5])} className="rounded-full bg-cream-100 px-3 py-1 text-ink/70 hover:bg-cream-200">
                Weekdays
              </button>
              <button type="button" onClick={() => setDays([0, 6])} className="rounded-full bg-cream-100 px-3 py-1 text-ink/70 hover:bg-cream-200">
                Weekends
              </button>
            </div>
            {days.length === 0 && <p className="mt-2 text-xs text-blush-600">Pick at least one day.</p>}
          </>
        )}

        <p className="mt-4 text-sm font-medium">Pick an icon</p>
        <div className="mt-2 grid grid-cols-8 gap-1.5">
          {routineEmojis.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => setEmoji(em)}
              aria-label={`Use ${em}`}
              aria-pressed={emoji === em}
              className={`aspect-square rounded-lg text-lg transition ${emoji === em ? 'bg-lavender-100 ring-2 ring-lavender-400' : 'bg-cream-50 hover:bg-blush-50'}`}
            >
              {em}
            </button>
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl bg-cream-100 py-2.5 text-sm font-medium text-ink/70 hover:bg-cream-200">
            Cancel
          </button>
          <button type="submit" disabled={!valid} className="flex-1 rounded-xl bg-lavender-500 py-2.5 text-sm font-medium text-white hover:bg-lavender-600 disabled:opacity-40">
            {item ? 'Save changes' : 'Add step'}
          </button>
        </div>
      </form>
    </div>
  )
}
