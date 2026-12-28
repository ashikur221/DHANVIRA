import { useStore } from '../../context/AppContext'

// Reads theme-aware colors from CSS variables for Recharts.
export function useChartColors() {
  const { theme } = useStore()
  const dark = theme === 'dark'
  return {
    grid: dark ? '#2a3028' : '#e4dbc8',
    axis: dark ? '#8b877a' : '#8a8271',
    tooltipBg: dark ? '#232a21' : '#fdfaf3',
    tooltipBorder: dark ? '#333b30' : '#ddd2bc',
    text: dark ? '#ece7da' : '#252923',
    heritage: '#123d32',
    heritageSoft: dark ? '#2c5645' : '#7fae9c',
    burgundy: '#6e2635',
    burgundySoft: dark ? '#7c3546' : '#b98a94',
    gold: '#c5a15b',
    goldSoft: dark ? '#8a7340' : '#d8bd7f',
    blue: '#3d5a80',
    blueSoft: dark ? '#5a7699' : '#9db8d8',
    amber: '#9a6b1f',
  }
}

import { CURRENCY_SYMBOLS_MAP } from '../../utils/format'

export const compactCurrency = (v, currency = 'BDT') => {
  const s = CURRENCY_SYMBOLS_MAP[currency] || currency
  if (Math.abs(v) >= 100000) return `${s}${(v / 100000).toFixed(1)}L`
  if (Math.abs(v) >= 1000) return `${s}${(v / 1000).toFixed(0)}k`
  return `${s}${v}`
}
