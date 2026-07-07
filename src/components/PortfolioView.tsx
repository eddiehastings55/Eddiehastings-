import { useMemo } from 'react'
import { useStore } from '../store/useStore'
import { portfolioValue, positionValue } from '../engine/portfolio'
import { dailyChangePct } from '../engine/market'
import type { Quote } from '../types'
import {
  formatCurrency,
  formatPct,
  formatShares,
  formatSignedCurrency,
  formatTime,
} from '../utils/format'
import { Chart } from './Chart'
import { AssetRow } from './AssetRow'

interface PortfolioViewProps {
  onSelect: (symbol: string) => void
}

/**
 * Reconstruct a portfolio value series by summing each held position's aligned
 * price history plus cash. All quote histories advance in lockstep, so index i
 * represents the same tick across every asset.
 */
function buildValueHistory(
  positions: { symbol: string; shares: number }[],
  quotes: Record<string, Quote>,
  cash: number,
): number[] {
  const lengths = positions
    .map((p) => quotes[p.symbol]?.history.length ?? 0)
    .filter((n) => n > 0)
  const len = lengths.length ? Math.min(...lengths) : 0
  if (len === 0) return [cash, cash]

  const series: number[] = []
  for (let i = 0; i < len; i++) {
    let total = cash
    for (const p of positions) {
      const history = quotes[p.symbol]?.history
      if (history) {
        total += p.shares * history[history.length - len + i]
      }
    }
    series.push(total)
  }
  return series
}

export function PortfolioView({ onSelect }: PortfolioViewProps) {
  const { quotes, portfolio } = useStore()

  const positions = useMemo(
    () =>
      Object.values(portfolio.positions).sort(
        (a, b) => positionValue(b, quotes[b.symbol]) - positionValue(a, quotes[a.symbol]),
      ),
    [portfolio.positions, quotes],
  )

  const total = portfolioValue(portfolio, quotes)
  const valueHistory = useMemo(
    () => buildValueHistory(positions, quotes, portfolio.cash),
    [positions, quotes, portfolio.cash],
  )

  const startValue = valueHistory[0]
  const changeAbs = total - startValue
  const changePct = startValue ? (changeAbs / startValue) * 100 : 0
  const up = changeAbs >= 0

  const invested = total - portfolio.cash

  return (
    <div className="portfolio">
      <div className="portfolio__hero">
        <span className="portfolio__label">Portfolio value</span>
        <span className="portfolio__total">{formatCurrency(total)}</span>
        <span className={up ? 'change change--up' : 'change change--down'}>
          {formatSignedCurrency(changeAbs)} ({formatPct(changePct)}) today
        </span>
      </div>

      <Chart data={valueHistory} height={220} color={up ? 'var(--up)' : 'var(--down)'} />

      <div className="summary-row">
        <SummaryTile label="Buying power" value={formatCurrency(portfolio.cash)} />
        <SummaryTile label="Invested" value={formatCurrency(invested)} />
        <SummaryTile label="Positions" value={String(positions.length)} />
      </div>

      <section className="section">
        <h2 className="section__title">Holdings</h2>
        {positions.length === 0 ? (
          <p className="empty">
            You don't own anything yet. Pick an asset from the market to place your first order.
          </p>
        ) : (
          <div className="list">
            {positions.map((position) => {
              const quote = quotes[position.symbol]
              if (!quote) return null
              const value = positionValue(position, quote)
              const cost = position.shares * position.avgCost
              const ret = value - cost
              return (
                <AssetRow
                  key={position.symbol}
                  quote={quote}
                  onSelect={onSelect}
                  subLabel={`${formatShares(position.shares)} sh · ${formatSignedCurrency(ret)}`}
                />
              )
            })}
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section__title">Recent activity</h2>
        {portfolio.transactions.length === 0 ? (
          <p className="empty">No orders yet.</p>
        ) : (
          <div className="txns">
            {portfolio.transactions.slice(0, 12).map((tx) => (
              <div key={tx.id} className="txn">
                <span className={tx.side === 'buy' ? 'tag tag--buy' : 'tag tag--sell'}>
                  {tx.side === 'buy' ? 'Buy' : 'Sell'}
                </span>
                <span className="txn__symbol">{tx.symbol}</span>
                <span className="txn__detail">
                  {formatShares(tx.shares)} @ {formatCurrency(tx.price)}
                </span>
                <span className="txn__time">{formatTime(tx.timestamp)}</span>
                <span className="txn__total">
                  {formatSignedCurrency(
                    (tx.side === 'sell' ? 1 : -1) * tx.shares * tx.price,
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <PortfolioMovers quotes={quotes} onSelect={onSelect} />
    </div>
  )
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="summary-tile">
      <span className="summary-tile__label">{label}</span>
      <span className="summary-tile__value">{value}</span>
    </div>
  )
}

/** Top gainers/losers across the whole market for a bit of context. */
function PortfolioMovers({
  quotes,
  onSelect,
}: {
  quotes: Record<string, Quote>
  onSelect: (symbol: string) => void
}) {
  const movers = useMemo(() => {
    return Object.values(quotes)
      .map((q) => ({ q, change: dailyChangePct(q) }))
      .sort((a, b) => b.change - a.change)
  }, [quotes])

  const top = movers.slice(0, 3)
  const bottom = movers.slice(-3).reverse()

  return (
    <section className="section">
      <h2 className="section__title">Movers</h2>
      <div className="movers">
        <div>
          <h3 className="movers__head movers__head--up">Gainers</h3>
          <div className="list">
            {top.map(({ q }) => (
              <AssetRow key={q.symbol} quote={q} onSelect={onSelect} />
            ))}
          </div>
        </div>
        <div>
          <h3 className="movers__head movers__head--down">Losers</h3>
          <div className="list">
            {bottom.map(({ q }) => (
              <AssetRow key={q.symbol} quote={q} onSelect={onSelect} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
