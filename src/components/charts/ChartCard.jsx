import { Card, CardHeader } from '../common/Card'
import { cn } from '../../utils/cn'

export function ChartCard({ title, subtitle, action, children, className, height = 260 }) {
  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader title={title} subtitle={subtitle} action={action} />
      <div className="px-3 pb-4 flex-1 min-h-0" style={{ height }}>
        {children}
      </div>
    </Card>
  )
}
