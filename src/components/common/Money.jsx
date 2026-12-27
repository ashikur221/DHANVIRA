import { useStore } from '../../context/AppContext'
import { formatCurrency } from '../../utils/format'
import { cn } from '../../utils/cn'

export function Money({ value, currency, sign = false, className }) {
  const { settings } = useStore()
  const cur = currency || settings.currency
  const formatted = formatCurrency(value, cur)
  return (
    <span className={cn('tnum font-medium', className)}>
      {sign && value > 0 ? '+' : sign && value < 0 ? '−' : ''}
      {formatted.replace('−', '')}
      {value < 0 ? ' Dr' : ''}
    </span>
  )
}
