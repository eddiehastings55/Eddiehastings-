import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import type { Portfolio, Quote } from '../types'
import { DEFAULT_WATCHLIST, STARTING_CASH } from '../data/assets'
import { buy as buyEngine, sell as sellEngine } from '../engine/portfolio'
import { createInitialQuotes, tickQuotes } from '../engine/market'

/** How often the simulated market advances, in milliseconds. */
const TICK_MS = 1800

const STORAGE_KEY = 'robinhood-demo:v1'

interface PersistedState {
  portfolio: Portfolio
  watchlist: string[]
}

interface StoreValue {
  quotes: Record<string, Quote>
  portfolio: Portfolio
  watchlist: string[]
  buy: (symbol: string, shares: number) => { ok: boolean; error?: string }
  sell: (symbol: string, shares: number) => { ok: boolean; error?: string }
  toggleWatch: (symbol: string) => void
  isWatched: (symbol: string) => boolean
  reset: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function freshPortfolio(): Portfolio {
  return { cash: STARTING_CASH, positions: {}, transactions: [] }
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      if (parsed.portfolio && parsed.watchlist) {
        return { portfolio: parsed.portfolio, watchlist: parsed.watchlist }
      }
    }
  } catch {
    // Corrupt or unavailable storage: fall back to defaults.
  }
  return { portfolio: freshPortfolio(), watchlist: [...DEFAULT_WATCHLIST] }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>(createInitialQuotes)
  const initial = useRef<PersistedState>()
  if (!initial.current) initial.current = loadPersisted()

  const [portfolio, setPortfolio] = useState<Portfolio>(initial.current.portfolio)
  const [watchlist, setWatchlist] = useState<string[]>(initial.current.watchlist)

  // Advance the market on a fixed interval.
  useEffect(() => {
    const id = setInterval(() => {
      setQuotes((prev) => tickQuotes(prev))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [])

  // Persist account state whenever it changes.
  useEffect(() => {
    const payload: PersistedState = { portfolio, watchlist }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage write failures (e.g. private mode quota).
    }
  }, [portfolio, watchlist])

  const buy = useCallback(
    (symbol: string, shares: number) => {
      const quote = quotes[symbol]
      if (!quote) return { ok: false, error: 'Unknown symbol.' }
      const result = buyEngine(portfolio, symbol, shares, quote.price, Date.now())
      if (result.ok) setPortfolio(result.portfolio)
      return { ok: result.ok, error: result.error }
    },
    [portfolio, quotes],
  )

  const sell = useCallback(
    (symbol: string, shares: number) => {
      const quote = quotes[symbol]
      if (!quote) return { ok: false, error: 'Unknown symbol.' }
      const result = sellEngine(portfolio, symbol, shares, quote.price, Date.now())
      if (result.ok) setPortfolio(result.portfolio)
      return { ok: result.ok, error: result.error }
    },
    [portfolio, quotes],
  )

  const toggleWatch = useCallback((symbol: string) => {
    setWatchlist((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol],
    )
  }, [])

  const isWatched = useCallback((symbol: string) => watchlist.includes(symbol), [watchlist])

  const reset = useCallback(() => {
    setPortfolio(freshPortfolio())
    setWatchlist([...DEFAULT_WATCHLIST])
  }, [])

  const value = useMemo<StoreValue>(
    () => ({ quotes, portfolio, watchlist, buy, sell, toggleWatch, isWatched, reset }),
    [quotes, portfolio, watchlist, buy, sell, toggleWatch, isWatched, reset],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within a StoreProvider')
  return ctx
}
