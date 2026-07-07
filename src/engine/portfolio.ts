import type { Portfolio, Position, Quote, Transaction } from '../types'

export interface TradeResult {
  ok: boolean
  error?: string
  portfolio: Portfolio
}

let txCounter = 0
function nextId(timestamp: number): string {
  txCounter += 1
  return `${timestamp}-${txCounter}`
}

export function positionValue(position: Position, quote: Quote | undefined): number {
  if (!quote) return 0
  return position.shares * quote.price
}

export function positionCost(position: Position): number {
  return position.shares * position.avgCost
}

/** Total account value: cash plus the marked value of every open position. */
export function portfolioValue(
  portfolio: Portfolio,
  quotes: Record<string, Quote>,
): number {
  let total = portfolio.cash
  for (const position of Object.values(portfolio.positions)) {
    total += positionValue(position, quotes[position.symbol])
  }
  return total
}

export function buy(
  portfolio: Portfolio,
  symbol: string,
  shares: number,
  price: number,
  timestamp: number,
): TradeResult {
  if (!(shares > 0)) {
    return { ok: false, error: 'Enter a quantity greater than zero.', portfolio }
  }
  const cost = shares * price
  if (cost > portfolio.cash + 1e-9) {
    return { ok: false, error: 'Not enough buying power for this order.', portfolio }
  }

  const existing = portfolio.positions[symbol]
  const newShares = (existing?.shares ?? 0) + shares
  const newCostBasis = (existing ? positionCostOf(existing) : 0) + cost
  const position: Position = {
    symbol,
    shares: newShares,
    avgCost: newCostBasis / newShares,
  }

  const transaction: Transaction = {
    id: nextId(timestamp),
    symbol,
    side: 'buy',
    shares,
    price,
    timestamp,
  }

  return {
    ok: true,
    portfolio: {
      cash: portfolio.cash - cost,
      positions: { ...portfolio.positions, [symbol]: position },
      transactions: [transaction, ...portfolio.transactions],
    },
  }
}

export function sell(
  portfolio: Portfolio,
  symbol: string,
  shares: number,
  price: number,
  timestamp: number,
): TradeResult {
  if (!(shares > 0)) {
    return { ok: false, error: 'Enter a quantity greater than zero.', portfolio }
  }
  const existing = portfolio.positions[symbol]
  if (!existing || existing.shares + 1e-9 < shares) {
    return { ok: false, error: 'You do not have enough shares to sell.', portfolio }
  }

  const proceeds = shares * price
  const remaining = existing.shares - shares
  const positions = { ...portfolio.positions }
  if (remaining <= 1e-9) {
    delete positions[symbol]
  } else {
    // Selling leaves the average cost basis unchanged.
    positions[symbol] = { ...existing, shares: remaining }
  }

  const transaction: Transaction = {
    id: nextId(timestamp),
    symbol,
    side: 'sell',
    shares,
    price,
    timestamp,
  }

  return {
    ok: true,
    portfolio: {
      cash: portfolio.cash + proceeds,
      positions,
      transactions: [transaction, ...portfolio.transactions],
    },
  }
}

function positionCostOf(position: Position): number {
  return position.shares * position.avgCost
}
