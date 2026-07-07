import { dailyChangePct } from '../engine/market'
import type { Quote } from '../types'
import { ASSET_BY_SYMBOL } from '../data/assets'
import { formatCurrency, formatPct } from '../utils/format'
import { Sparkline } from './Chart'

interface AssetRowProps {
  quote: Quote
  onSelect: (symbol: string) => void
  /** Optional right-aligned detail (e.g. shares held) shown under the price. */
  subLabel?: string
}

export function AssetRow({ quote, onSelect, subLabel }: AssetRowProps) {
  const asset = ASSET_BY_SYMBOL[quote.symbol]
  const change = dailyChangePct(quote)
  const up = change >= 0

  return (
    <button className="asset-row" onClick={() => onSelect(quote.symbol)}>
      <div className="asset-row__id">
        <span className="asset-row__symbol">{quote.symbol}</span>
        <span className="asset-row__name">{asset?.name ?? quote.symbol}</span>
      </div>
      <Sparkline data={quote.history} />
      <div className="asset-row__price">
        <span className="asset-row__last">{formatCurrency(quote.price)}</span>
        <span className={up ? 'pill pill--up' : 'pill pill--down'}>{formatPct(change)}</span>
        {subLabel && <span className="asset-row__sub">{subLabel}</span>}
      </div>
    </button>
  )
}
