import { useEffect, useState } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import { goalCategories } from '../data/sample.js'
import { newId } from '../hooks/useGoals.js'

const inputClass =
  'mt-1.5 w-full rounded-xl border border-lavender-100 bg-cream-50 px-3 py-2.5 text-sm outline-none transition placeholder:text-ink/40 focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100'

// A pop-up form used for both "New goal" and "Edit goal".
export default function GoalForm({ goal, onSave, onClose }) {
  const [title, setTitle] = useState(goal?.title ?? '')
  const [category, setCategory] = useState(goal?.category ?? goalCategories[0])
  const [why, setWhy] = useState(goal?.why ?? '')
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? '')
  const [steps, setSteps] = useState(goal?.steps ?? [])
  const [stepText, setStepText] = useState('')

  // Close with the Escape key.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const addStep = () => {
    if (!stepText.trim()) return
    setSteps((prev) => [...prev, { id: newId(), text: stepText.trim(), done: false }])
    setStepText('')
  }

  const submit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    // Include a step that was typed but not yet added with the + button.
    const finalSteps = stepText.trim() ? [...steps, { id: newId(), text: stepText.trim(), done: false }] : steps
    onSave({ title: title.trim(), category, why: why.trim(), targetDate, steps: finalSteps })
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
        aria-labelledby="goal-form-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:max-w-lg sm:rounded-3xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="goal-form-title" className="text-xl font-semibold text-lavender-700">
            {goal ? 'Edit goal' : 'New goal'} 🌱
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-ink/50 hover:bg-cream-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium">
            What do you want to achieve?
            <input autoFocus required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Learn to play guitar" className={inputClass} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                {goalCategories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Target date <span className="font-normal text-ink/50">(optional)</span>
              <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={inputClass} />
            </label>
          </div>

          <label className="block text-sm font-medium">
            Why does this matter to you? <span className="font-normal text-ink/50">(optional)</span>
            <textarea rows={2} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Your reason keeps you going on hard days" className={`${inputClass} resize-none`} />
          </label>

          <div>
            <p className="text-sm font-medium">Steps</p>
            <p className="text-xs text-ink/50">Break it into small steps — your progress is based on these.</p>
            <ul className="mt-2 space-y-1.5">
              {steps.map((s, i) => (
                <li key={s.id} className="flex items-center gap-2 rounded-lg bg-lavender-50 px-3 py-2 text-sm">
                  <span className="text-xs font-medium text-lavender-500">{i + 1}.</span>
                  <span className={`flex-1 ${s.done ? 'text-ink/50 line-through' : ''}`}>{s.text}</span>
                  <button type="button" onClick={() => setSteps((p) => p.filter((x) => x.id !== s.id))} className="text-ink/40 hover:text-blush-500" aria-label={`Remove step ${s.text}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex gap-2">
              <input
                value={stepText}
                onChange={(e) => setStepText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addStep()
                  }
                }}
                placeholder="Add a step and press Enter"
                className={`${inputClass} mt-0`}
              />
              <button type="button" onClick={addStep} className="shrink-0 rounded-xl bg-lavender-100 px-3 text-lavender-600 hover:bg-lavender-200" aria-label="Add step">
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl bg-cream-100 py-2.5 text-sm font-medium text-ink/70 hover:bg-cream-200">
            Cancel
          </button>
          <button type="submit" disabled={!title.trim()} className="flex-1 rounded-xl bg-lavender-500 py-2.5 text-sm font-medium text-white hover:bg-lavender-600 disabled:opacity-40">
            {goal ? 'Save changes' : 'Create goal'}
          </button>
        </div>
      </form>
    </div>
  )
}
