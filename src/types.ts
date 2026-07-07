export type AssetClass = 'stock' | 'crypto'

export interface Asset {
  symbol: string
  name: string
  assetClass: AssetClass
  /** Starting price used to seed the simulation. */
  seedPrice: number
  /** Per-tick volatility as a fraction of price (higher = swingier). */
  volatility: number
}

export interface Quote {
  symbol: string
  price: number
  /** Rolling price history, oldest first. Used for charts and daily change. */
  history: number[]
}

export interface Position {
  symbol: string
  shares: number
  /** Average cost basis per share. */
  avgCost: number
}

export type TransactionSide = 'buy' | 'sell'

export interface Transaction {
  id: string
  symbol: string
  side: TransactionSide
  shares: number
  price: number
  timestamp: number
}

export interface Portfolio {
  cash: number
  positions: Record<string, Position>
  transactions: Transaction[]
}
