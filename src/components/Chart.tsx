import { useMemo } from 'react'

interface ChartProps {
  data: number[]
  /** Color of the line; defaults to the up/down color based on trend. */
  color?: string
  height?: number
  strokeWidth?: number
  /** Show a soft gradient fill beneath the line. */
  fill?: boolean
}

/**
 * A dependency-free line chart rendered as inline SVG. It normalizes the
 * series into a 0–100 viewBox so it scales fluidly to any container width.
 */
export function Chart({
  data,
  color,
  height = 220,
  strokeWidth = 2,
  fill = true,
}: ChartProps) {
  const { path, area, trendColor, gradientId } = useMemo(() => {
    const points = data.length > 1 ? data : [data[0] ?? 0, data[0] ?? 0]
    const min = Math.min(...points)
    const max = Math.max(...points)
    const range = max - min || 1
    const stepX = 100 / (points.length - 1)

    const coords = points.map((value, i) => {
      const x = i * stepX
      // Leave a little vertical padding so the line never touches the edges.
      const y = 96 - ((value - min) / range) * 92 - 2
      return [x, y] as const
    })

    const line = coords
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`)
      .join(' ')

    const last = coords[coords.length - 1]
    const first = coords[0]
    const areaPath = `${line} L${last[0].toFixed(2)},100 L${first[0].toFixed(2)},100 Z`

    const trend =
      color ?? (points[points.length - 1] >= points[0] ? 'var(--up)' : 'var(--down)')

    return {
      path: line,
      area: areaPath,
      trendColor: trend,
      gradientId: `chart-grad-${Math.round(min)}-${points.length}`,
    }
  }, [data, color])

  return (
    <svg
      className="chart"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ height }}
      role="img"
      aria-label="Price chart"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={trendColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={trendColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#${gradientId})`} stroke="none" />}
      <path
        d={path}
        fill="none"
        stroke={trendColor}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

interface SparklineProps {
  data: number[]
  width?: number
  height?: number
}

/** Compact chart for list rows. */
export function Sparkline({ data, width = 88, height = 32 }: SparklineProps) {
  const up = (data[data.length - 1] ?? 0) >= (data[0] ?? 0)
  return (
    <div style={{ width, height, flexShrink: 0 }}>
      <Chart
        data={data}
        height={height}
        color={up ? 'var(--up)' : 'var(--down)'}
        strokeWidth={1.5}
        fill={false}
      />
    </div>
  )
}
