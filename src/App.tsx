import { useState } from 'react'
import { StoreProvider, useStore } from './store/useStore'
import { portfolioValue } from './engine/portfolio'
import { formatCurrency } from './utils/format'
import { PortfolioView } from './components/PortfolioView'
import { MarketView } from './components/MarketView'
import { WatchlistView } from './components/WatchlistView'
import { AssetDetail } from './components/AssetDetail'

type Tab = 'portfolio' | 'market' | 'watchlist'

function Shell() {
  const { quotes, portfolio, reset } = useStore()
  const [tab, setTab] = useState<Tab>('portfolio')
  const [selected, setSelected] = useState<string | null>(null)

  const total = portfolioValue(portfolio, quotes)

  function select(symbol: string) {
    setSelected(symbol)
  }

  const navItems: { id: Tab; label: string }[] = [
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'market', label: 'Market' },
    { id: 'watchlist', label: 'Watchlist' },
  ]

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden />
          <span className="brand__name">Robinhood</span>
          <span className="brand__demo">demo</span>
        </div>

        <nav className="nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={tab === item.id && !selected ? 'nav__item nav__item--active' : 'nav__item'}
              onClick={() => {
                setSelected(null)
                setTab(item.id)
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="topbar__right">
          <span className="topbar__value">{formatCurrency(total)}</span>
          <button
            className="btn-ghost"
            onClick={() => {
              if (confirm('Reset your demo account to $10,000 cash?')) reset()
            }}
          >
            Reset
          </button>
        </div>
      </header>

      <main className="content">
        {selected ? (
          <AssetDetail symbol={selected} onBack={() => setSelected(null)} />
        ) : tab === 'portfolio' ? (
          <PortfolioView onSelect={select} />
        ) : tab === 'market' ? (
          <MarketView onSelect={select} />
        ) : (
          <WatchlistView onSelect={select} />
        )}
      </main>

      <footer className="footnote">
        Simulated market for demonstration only — prices are randomly generated and no real
        trades occur.
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
