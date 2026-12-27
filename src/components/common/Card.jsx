import { cn } from '../../utils/cn'

export function Card({ className, children, hover = false, ...rest }) {
  return (
    <div className={cn('card', hover && 'card-hover', className)} {...rest}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-3 px-5 pt-4 pb-3', className)}>
      <div>
        <h3 className="font-display text-lg font-semibold text-[var(--text)] leading-tight">{title}</h3>
        {subtitle && <p className="text-xs text-[var(--text-faint)] mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
