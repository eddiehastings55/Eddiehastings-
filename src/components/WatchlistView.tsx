import { useStore } from '../store/useStore'
import { AssetRow } from './AssetRow'

interface WatchlistViewProps {
  onSelect: (symbol: string) => void
}

export function WatchlistView({ onSelect }: WatchlistViewProps) {
  const { quotes, watchlist } = useStore()
  const rows = watchlist.map((s) => quotes[s]).filter(Boolean)

  return (
    <div className="watchlist">
      <h1 className="view-title">Watchlist</h1>
      {rows.length === 0 ? (
        <p className="empty">
          Your watchlist is empty. Open an asset and tap “Add to Watchlist” to track it here.
        </p>
      ) : (
        <div className="list">
          {rows.map((quote) => (
            <AssetRow key={quote.symbol} quote={quote} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  )
}
