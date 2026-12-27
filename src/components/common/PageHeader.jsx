export function PageHeader({ title, subtitle, actions, eyebrow }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[var(--color-gold)] mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl sm:text-[1.9rem] font-semibold text-[var(--text)] leading-tight">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-[var(--text-soft)] mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 no-print">{actions}</div>}
    </div>
  )
}
