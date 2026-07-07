export function formatCurrency(value: number, opts: { compact?: boolean } = {}): string {
  const decimals = Math.abs(value) < 1 && value !== 0 ? 4 : 2
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: opts.compact ? 0 : decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatNumber(value: number, decimals = 2): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatPct(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export function formatSignedCurrency(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return `${sign}${formatCurrency(Math.abs(value))}`
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** Trim trailing zeros from a share count (e.g. 2.500000 -> "2.5"). */
export function formatShares(shares: number): string {
  return Number(shares.toFixed(6)).toString()
}
