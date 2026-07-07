import type { Asset, Quote } from '../types'
import { ASSETS } from '../data/assets'

/** Number of historical points seeded per asset (roughly one trading session). */
const HISTORY_LENGTH = 78

/** Cap on stored history so charts stay light as the sim runs. */
const MAX_HISTORY = 160

/**
 * A tiny geometric-random-walk market simulator. Each tick nudges every
 * price by a volatility-scaled random step with a slight mean-reverting pull
 * toward the seed price, so quotes wander without drifting to zero or infinity.
 */

function clampPrice(price: number): number {
  return Math.max(price, 0.0001)
}

function step(asset: Asset, price: number): number {
  const shock = (Math.random() - 0.5) * 2 * asset.volatility
  // Gentle pull back toward the seed price keeps the walk bounded.
  const reversion = (asset.seedPrice - price) / asset.seedPrice * 0.02
  const next = price * (1 + shock + reversion)
  return clampPrice(round(next, price))
}

/** Round to a sensible number of decimals given the price magnitude. */
function round(value: number, reference: number): number {
  const decimals = reference < 1 ? 5 : reference < 100 ? 2 : 2
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

function seedHistory(asset: Asset): number[] {
  const history: number[] = []
  let price = asset.seedPrice
  // Walk backward-ish from the seed to build a plausible recent trail.
  for (let i = 0; i < HISTORY_LENGTH; i++) {
    price = step(asset, price)
    history.push(price)
  }
  return history
}

export function createInitialQuotes(): Record<string, Quote> {
  const quotes: Record<string, Quote> = {}
  for (const asset of ASSETS) {
    const history = seedHistory(asset)
    quotes[asset.symbol] = {
      symbol: asset.symbol,
      price: history[history.length - 1],
      history,
    }
  }
  return quotes
}

/** Advance every quote by one tick, returning a new map (immutable update). */
export function tickQuotes(
  quotes: Record<string, Quote>,
  assets: Asset[] = ASSETS,
): Record<string, Quote> {
  const next: Record<string, Quote> = {}
  for (const asset of assets) {
    const current = quotes[asset.symbol]
    if (!current) continue
    const price = step(asset, current.price)
    const history = [...current.history, price]
    if (history.length > MAX_HISTORY) history.shift()
    next[asset.symbol] = { symbol: asset.symbol, price, history }
  }
  return next
}

/** Percentage change from the first point of history to the current price. */
export function dailyChangePct(quote: Quote): number {
  const first = quote.history[0]
  if (!first) return 0
  return ((quote.price - first) / first) * 100
}
