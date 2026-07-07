import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore'
import { ASSETS } from '../data/assets'
import type { AssetClass } from '../types'
import { AssetRow } from './AssetRow'

interface MarketViewProps {
  onSelect: (symbol: string) => void
}

type Filter = 'all' | AssetClass

export function MarketView({ onSelect }: MarketViewProps) {
  const { quotes } = useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toUpperCase()
    return ASSETS.filter((a) => filter === 'all' || a.assetClass === filter)
      .filter((a) => !q || a.symbol.includes(q) || a.name.toUpperCase().includes(q))
      .map((a) => quotes[a.symbol])
      .filter(Boolean)
  }, [quotes, filter, query])

  return (
    <div className="market">
      <div className="market__head">
        <h1 className="view-title">Market</h1>
        <input
          className="search"
          placeholder="Search symbol or name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="filters">
        {(['all', 'stock', 'crypto'] as Filter[]).map((f) => (
          <button
            key={f}
            className={filter === f ? 'chip chip--active' : 'chip'}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : f === 'stock' ? 'Stocks' : 'Crypto'}
          </button>
        ))}
      </div>

      <div className="list">
        {rows.map((quote) => (
          <AssetRow key={quote.symbol} quote={quote} onSelect={onSelect} />
        ))}
        {rows.length === 0 && <p className="empty">No assets match your search.</p>}
      </div>
    </div>
  )
}
