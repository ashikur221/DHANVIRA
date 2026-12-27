import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn'

export function Modal({ open, onClose, title, subtitle, children, footer, wide = false }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cn(
        'relative w-full bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-lg)]',
        'rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto scrollbar-thin',
        wide ? 'sm:max-w-2xl' : 'sm:max-w-md'
      )}>
        <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-[var(--border)] sticky top-0 bg-[var(--surface)] z-10">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text)]">{title}</h2>
            {subtitle && <p className="text-xs text-[var(--text-faint)] mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-icon" aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="px-5 py-3 border-t border-[var(--border)] flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  )
}
