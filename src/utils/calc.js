import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns'
import { monthKey, parseDate } from './format'

export const sum = (arr, fn) => arr.reduce((a, x) => a + (fn ? fn(x) : Number(x) || 0), 0)

export function byMonth(items, dateFn, valueFn, months = 6) {
  const now = new Date()
  const keys = []
  for (let i = months - 1; i >= 0; i--) keys.push(format(subMonths(now, i), 'MMM yyyy'))
  const buckets = Object.fromEntries(keys.map((k) => [k, 0]))
  const keyOf = (d) => format(parseDate(d), 'MMM yyyy')
  items.forEach((item) => {
    const k = keyOf(dateFn(item))
    if (k in buckets) buckets[k] += Number(valueFn(item)) || 0
  })
  return keys.map((name) => ({ name, value: Math.round(buckets[name]) }))
}

export function thisMonth(items, dateFn) {
  const now = new Date()
  return items.filter((i) => {
    const d = parseDate(dateFn(i))
    return d >= startOfMonth(now) && d <= endOfMonth(now)
  })
}

export function filterByRange(items, dateFn, range) {
  if (!range?.from || !range?.to) return items
  const from = startOfMonth(parseDate(range.from))
  const to = endOfMonth(parseDate(range.to))
  return items.filter((i) => {
    const d = parseDate(dateFn(i))
    return d >= from && d <= to
  })
}

// Net worth walk-back: current net worth minus cumulative net flows after each month
export function wealthSeries(netWorthNow, items, dateFn, valueFn, months = 8) {
  const now = new Date()
  const monthsList = []
  for (let i = months - 1; i >= 0; i--) monthsList.push(subMonths(now, i))
  const sorted = [...items].sort((a, b) => parseDate(dateFn(a)) - parseDate(dateFn(b)))
  // cumulative net flow up to end of each month
  const result = []
  let cum = 0
  let idx = 0
  monthsList.forEach((m) => {
    const end = endOfMonth(m)
    while (idx < sorted.length && parseDate(dateFn(sorted[idx])) <= end) {
      cum += Number(valueFn(sorted[idx])) || 0
      idx++
    }
    // value at end of month m = netWorthNow - (total flow after m)
    // compute flows after m on the fly below instead
    result.push({ month: format(m, 'MMM yy'), cumNet: cum, end })
  })
  const totalFlow = result.length ? result[result.length - 1].cumNet : 0
  return result.map((r) => ({
    name: r.month,
    value: Math.round(netWorthNow - (totalFlow - r.cumNet)),
  }))
}

export function monthBounds(offset = 0) {
  const d = subMonths(new Date(), offset)
  return { from: startOfMonth(d), to: endOfMonth(d) }
}

export { monthKey }
