import { format, parseISO } from 'date-fns'

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const parseDate = (d) => (typeof d === 'string' ? parseISO(d) : d)

const CURRENCY_SYMBOLS = { BDT: '৳', INR: '₹', USD: '$', EUR: '€', GBP: '£' }

export const CURRENCY_SYMBOLS_MAP = CURRENCY_SYMBOLS

export function formatCurrency(amount, currency = 'BDT', opts = {}) {
  const n = Number(amount) || 0
  const abs = Math.abs(n)
  const symbol = CURRENCY_SYMBOLS[currency] || currency
  const decimals = abs >= 100 ? 0 : 2
  const num = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  const sign = n < 0 ? '−' : ''
  const prefix = opts.symbolFirst === false ? '' : symbol
  const suffix = opts.symbolFirst === false ? ` ${symbol}` : ''
  return `${sign}${prefix}${num}${suffix}`
}

export function formatDate(d, fmtStr = 'dd MMM yyyy') {
  if (!d) return '—'
  try {
    return format(parseDate(d), fmtStr)
  } catch {
    return String(d)
  }
}

export function formatMonth(d) {
  try {
    return format(parseDate(d), 'MMM yyyy')
  } catch {
    return String(d)
  }
}

export function timeAgo(d) {
  const date = parseDate(d)
  const diff = Date.now() - date.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(d)
}

export function isThisMonth(d) {
  const date = parseDate(d)
  const now = new Date()
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
}

export function monthKey(d) {
  const date = parseDate(d)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}
