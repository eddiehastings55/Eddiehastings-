import type { Asset } from '../types'

/**
 * The tradable universe for the demo. Prices are fictional starting points;
 * the market engine takes over and simulates movement from here.
 */
export const ASSETS: Asset[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', assetClass: 'stock', seedPrice: 189.4, volatility: 0.006 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', assetClass: 'stock', seedPrice: 421.9, volatility: 0.006 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', assetClass: 'stock', seedPrice: 124.6, volatility: 0.012 },
  { symbol: 'TSLA', name: 'Tesla, Inc.', assetClass: 'stock', seedPrice: 248.5, volatility: 0.015 },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', assetClass: 'stock', seedPrice: 197.1, volatility: 0.008 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', assetClass: 'stock', seedPrice: 176.3, volatility: 0.007 },
  { symbol: 'META', name: 'Meta Platforms, Inc.', assetClass: 'stock', seedPrice: 563.2, volatility: 0.009 },
  { symbol: 'AMD', name: 'Advanced Micro Devices', assetClass: 'stock', seedPrice: 146.8, volatility: 0.013 },
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF', assetClass: 'stock', seedPrice: 578.4, volatility: 0.004 },
  { symbol: 'BTC', name: 'Bitcoin', assetClass: 'crypto', seedPrice: 68420.0, volatility: 0.018 },
  { symbol: 'ETH', name: 'Ethereum', assetClass: 'crypto', seedPrice: 3325.0, volatility: 0.02 },
  { symbol: 'DOGE', name: 'Dogecoin', assetClass: 'crypto', seedPrice: 0.162, volatility: 0.03 },
]

export const ASSET_BY_SYMBOL: Record<string, Asset> = Object.fromEntries(
  ASSETS.map((a) => [a.symbol, a]),
)

/** Symbols shown on the watchlist by default. */
export const DEFAULT_WATCHLIST = ['AAPL', 'NVDA', 'TSLA', 'BTC', 'ETH']

/** Starting cash balance for a fresh account. */
export const STARTING_CASH = 10_000
