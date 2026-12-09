import { useState } from 'react'
import { Check, ChevronDown, Pencil, Trash2, CalendarDays, Plus, Trophy, RotateCcw } from 'lucide-react'
import { goalProgress, daysLeft } from '../hooks/useGoals.js'

const categoryColors = {
  Learning: 'bg-lavender-100 text-lavender-600',
  Health: 'bg-blush-100 text-blush-600',
  Career: 'bg-cream-200 text-lavender-700',
  Finance: 'bg-lavender-50 text-lavender-700',
  Mind: 'bg-blush-50 text-blush-500',
  Relationships: 'bg-blush-100 text-blush-500',
  Other: 'bg-cream-100 text-ink/70',
}

function ProgressRing({ value }) {
  const r = 22
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-14 w-14 shrink-0">
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
        <defs>
          <linearGradient id="ring" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--color-lavender-400)" />
            <stop offset="100%" stopColor="var(--color-blush-400)" />
          </linearGradient>
        </defs>
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--color-lavender-100)" strokeWidth="6" />
        <circle
          cx="28" cy="28" r={r} fill="none" stroke="url(#ring)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (value / 100) * c}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">{value}%</span>
    </div>
  )
}

function DueLabel({ goal }) {
  const days = daysLeft(goal.targetDate)
  if (days === null) return null
  const date = new Date(goal.targetDate + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  let text = `${days} days left`
  let tone = 'text-ink/50'
  if (goal.completed) text = date
  else if (days < 0) [text, tone] = [`${-days} days overdue`, 'text-blush-600']
  else if (days === 0) [text, tone] = ['Due today', 'text-blush-600']
  else if (days <= 14) tone = 'text-blush-500'
  return (
    <span className={`flex items-center gap-1 text-xs ${tone}`} title={date}>
      <CalendarDays className="h-3.5 w-3.5" /> {text}
    </span>
  )
}

export default function GoalCard({ goal, actions, onEdit }) {
  const [open, setOpen] = useState(false)
  const [stepText, setStepText] = useState('')
  const progress = goalProgress(goal)
  const doneSteps = goal.steps.filter((s) => s.done).length

  const addStep = (e) => {
    e.preventDefault()
    if (!stepText.trim()) return
    actions.addStep(goal.id, stepText.trim())
    setStepText('')
  }

  const remove = () => {
    if (window.confirm(`Delete the goal "${goal.title}"? This can't be undone.`)) actions.deleteGoal(goal.id)
  }

  return (
    <article className={`rounded-[var(--radius-card)] bg-white/85 p-5 shadow-sm ring-1 transition ${goal.completed ? 'ring-blush-200' : 'ring-lavender-100'}`}>
      <div className="flex items-start gap-4">
        <ProgressRing value={progress} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${categoryColors[goal.category] ?? categoryColors.Other}`}>
              {goal.category}
            </span>
            {goal.completed && (
              <span className="flex items-center gap-1 rounded-full bg-blush-100 px-2 py-0.5 text-[11px] font-medium text-blush-600">
                <Trophy className="h-3 w-3" /> Achieved
              </span>
            )}
          </div>
          <h3 className={`mt-1.5 font-semibold leading-snug ${goal.completed ? 'text-ink/60' : ''}`}>{goal.title}</h3>
          {goal.why && <p className="mt-1 text-sm text-ink/60">“{goal.why}”</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <DueLabel goal={goal} />
            <span className="text-xs text-ink/50">{doneSteps}/{goal.steps.length} steps</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1 border-t border-lavender-50 pt-3">
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-lavender-600 hover:bg-lavender-50">
          Steps <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
        </button>
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => actions.toggleComplete(goal.id)}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium ${goal.completed ? 'text-ink/60 hover:bg-cream-100' : 'text-blush-600 hover:bg-blush-50'}`}
          >
            {goal.completed ? <><RotateCcw className="h-3.5 w-3.5" /> Reopen</> : <><Trophy className="h-3.5 w-3.5" /> Mark achieved</>}
          </button>
          <button onClick={() => onEdit(goal)} className="rounded-lg p-1.5 text-ink/50 hover:bg-cream-100 hover:text-ink" aria-label="Edit goal">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={remove} className="rounded-lg p-1.5 text-ink/50 hover:bg-blush-50 hover:text-blush-600" aria-label="Delete goal">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-2">
          <ul className="space-y-1">
            {goal.steps.map((s) => (
              <li key={s.id} className="group flex items-center gap-2">
                <button onClick={() => actions.toggleStep(goal.id, s.id)} className="flex flex-1 items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-cream-50">
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${s.done ? 'border-lavender-500 bg-lavender-500 text-white' : 'border-lavender-200'}`}>
                    {s.done && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className={`text-sm ${s.done ? 'text-ink/50 line-through' : ''}`}>{s.text}</span>
                </button>
                <button onClick={() => actions.deleteStep(goal.id, s.id)} className="rounded p-1 text-ink/30 hover:text-blush-500 sm:opacity-0 sm:group-hover:opacity-100" aria-label={`Delete step ${s.text}`}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={addStep} className="mt-2 flex gap-2">
            <input
              value={stepText}
              onChange={(e) => setStepText(e.target.value)}
              placeholder="Add a step…"
              className="w-full rounded-lg border border-lavender-100 bg-cream-50 px-3 py-2 text-sm outline-none focus:border-lavender-300 focus:ring-2 focus:ring-lavender-100"
            />
            <button type="submit" className="shrink-0 rounded-lg bg-lavender-100 px-2.5 text-lavender-600 hover:bg-lavender-200" aria-label="Add step">
              <Plus className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </article>
  )
}
