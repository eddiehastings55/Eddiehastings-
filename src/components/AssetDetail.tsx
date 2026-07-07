import { useStore } from '../store/useStore'
import { ASSET_BY_SYMBOL } from '../data/assets'
import { dailyChangePct } from '../engine/market'
import { positionValue } from '../engine/portfolio'
import {
  formatCurrency,
  formatPct,
  formatShares,
  formatSignedCurrency,
} from '../utils/format'
import { Chart } from './Chart'
import { TradePanel } from './TradePanel'

interface AssetDetailProps {
  symbol: string
  onBack: () => void
}

export function AssetDetail({ symbol, onBack }: AssetDetailProps) {
  const { quotes, portfolio, isWatched, toggleWatch } = useStore()
  const quote = quotes[symbol]
  const asset = ASSET_BY_SYMBOL[symbol]

  if (!quote || !asset) return null

  const change = dailyChangePct(quote)
  const changeAbs = quote.price - quote.history[0]
  const up = change >= 0
  const position = portfolio.positions[symbol]

  return (
    <div className="detail">
      <div className="detail__main">
        <button className="link-back" onClick={onBack}>
          ← Back
        </button>

        <div className="detail__head">
          <div>
            <h1 className="detail__name">{asset.name}</h1>
            <span className="detail__symbol">
              {symbol} · {asset.assetClass === 'crypto' ? 'Crypto' : 'Stock'}
            </span>
          </div>
          <button
            className={isWatched(symbol) ? 'btn-ghost btn-ghost--active' : 'btn-ghost'}
            onClick={() => toggleWatch(symbol)}
          >
            {isWatched(symbol) ? '★ In Watchlist' : '☆ Add to Watchlist'}
          </button>
        </div>

        <div className="detail__price">
          <span className="detail__last">{formatCurrency(quote.price)}</span>
          <span className={up ? 'change change--up' : 'change change--down'}>
            {formatSignedCurrency(changeAbs)} ({formatPct(change)})
          </span>
        </div>

        <Chart data={quote.history} height={260} />

        {position && (
          <div className="card position-summary">
            <h2 className="card__title">Your position</h2>
            <div className="stat-grid">
              <Stat label="Shares" value={formatShares(position.shares)} />
              <Stat label="Avg cost" value={formatCurrency(position.avgCost)} />
              <Stat label="Market value" value={formatCurrency(positionValue(position, quote))} />
              <Stat
                label="Total return"
                value={formatSignedCurrency(
                  positionValue(position, quote) - position.shares * position.avgCost,
                )}
                tone={positionValue(position, quote) >= position.shares * position.avgCost ? 'up' : 'down'}
              />
            </div>
          </div>
        )}
      </div>

      <aside className="detail__side">
        <TradePanel symbol={symbol} />
      </aside>
    </div>
  )
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: 'up' | 'down'
}) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span
        className="stat__value"
        style={tone ? { color: tone === 'up' ? 'var(--up)' : 'var(--down)' } : undefined}
      >
        {value}
      </span>
    </div>
  )
}
