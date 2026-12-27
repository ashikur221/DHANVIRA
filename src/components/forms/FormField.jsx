import { cn } from '../../utils/cn'

export function FormField({ label, error, required, hint, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label className="label">
          {label} {required && <span className="text-[var(--color-burgundy)]">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-[0.7rem] text-[var(--text-faint)] mt-1">{hint}</p>}
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  )
}

export function TextInput(props) {
  return <input {...props} className={cn('input', props.className)} />
}

export function SelectInput({ children, ...props }) {
  return (
    <select {...props} className={cn('select', props.className)}>
      {children}
    </select>
  )
}

export function TextArea(props) {
  return <textarea rows={3} {...props} className={cn('textarea', props.className)} />
}
