export default function Card({ title, action, className = '', children }) {
  return (
    <section
      className={`rounded-[var(--radius-card)] bg-white/80 p-5 shadow-sm ring-1 ring-lavender-100 sm:p-6 ${className}`}
    >
      {title && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
