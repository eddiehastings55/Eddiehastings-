import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore'
import type { TransactionSide } from '../types'
import { formatCurrency, formatShares } from '../utils/format'

interface TradePanelProps {
  symbol: string
}

export function TradePanel({ symbol }: TradePanelProps) {
  const { quotes, portfolio, buy, sell } = useStore()
  const [side, setSide] = useState<TransactionSide>('buy')
  const [qty, setQty] = useState('1')
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const quote = quotes[symbol]
  const shares = Number(qty)
  const held = portfolio.positions[symbol]?.shares ?? 0

  const estimate = useMemo(() => {
    if (!quote || !(shares > 0)) return 0
    return shares * quote.price
  }, [quote, shares])

  if (!quote) return null

  function submit() {
    setMessage(null)
    if (!(shares > 0)) {
      setMessage({ kind: 'error', text: 'Enter a quantity greater than zero.' })
      return
    }
    const result = side === 'buy' ? buy(symbol, shares) : sell(symbol, shares)
    if (result.ok) {
      setMessage({
        kind: 'ok',
        text: `${side === 'buy' ? 'Bought' : 'Sold'} ${formatShares(shares)} ${symbol} @ ${formatCurrency(quote.price)}`,
      })
      setQty('1')
    } else {
      setMessage({ kind: 'error', text: result.error ?? 'Order failed.' })
    }
  }

  return (
    <div className="card trade-panel">
      <div className="trade-panel__tabs">
        <button
          className={side === 'buy' ? 'tab tab--active' : 'tab'}
          onClick={() => setSide('buy')}
        >
          Buy
        </button>
        <button
          className={side === 'sell' ? 'tab tab--active' : 'tab'}
          onClick={() => setSide('sell')}
        >
          Sell
        </button>
      </div>

      <label className="field">
        <span className="field__label">Shares</span>
        <input
          className="field__input"
          type="number"
          min="0"
          step="any"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />
      </label>

      <div className="trade-panel__row">
        <span>Market price</span>
        <span>{formatCurrency(quote.price)}</span>
      </div>
      <div className="trade-panel__row">
        <span>Estimated {side === 'buy' ? 'cost' : 'credit'}</span>
        <strong>{formatCurrency(estimate)}</strong>
      </div>
      <div className="trade-panel__row trade-panel__row--muted">
        <span>{side === 'buy' ? 'Buying power' : 'Shares owned'}</span>
        <span>{side === 'buy' ? formatCurrency(portfolio.cash) : formatShares(held)}</span>
      </div>

      <button
        className={side === 'buy' ? 'btn btn--buy' : 'btn btn--sell'}
        onClick={submit}
      >
        {side === 'buy' ? 'Buy' : 'Sell'} {symbol}
      </button>

      {message && (
        <p className={message.kind === 'ok' ? 'trade-msg trade-msg--ok' : 'trade-msg trade-msg--error'}>
          {message.text}
        </p>
      )}
    </div>
  )
}
