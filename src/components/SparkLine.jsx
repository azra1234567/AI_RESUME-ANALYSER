// Feature 2: Score history sparkline chart
export default function SparkLine({ analyses }) {
  if (!analyses || analyses.length < 2) return null

  const scores = analyses.slice(-10).map(a => a.overall_score || 0)
  const w = 220, h = 56
  const min = Math.min(...scores) - 5
  const max = Math.max(...scores) + 5
  const range = max - min || 1

  const pts = scores.map((s, i) => {
    const x = (i / (scores.length - 1)) * (w - 16) + 8
    const y = h - 8 - ((s - min) / range) * (h - 16)
    return `${x},${y}`
  })

  const pathD = `M ${pts.join(' L ')}`
  const areaD = `M ${pts[0]} L ${pts.join(' L ')} L ${(w - 8)},${h} L 8,${h} Z`

  const latest = scores[scores.length - 1]
  const prev = scores[scores.length - 2]
  const diff = latest - prev
  const color = diff >= 0 ? 'var(--green)' : 'var(--red)'

  return (
    <div style={{ padding: '1rem 1.25rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500 }}>Score trend</span>
        <span style={{ fontSize: 12, color, fontWeight: 600 }}>
          {diff >= 0 ? '▲' : '▼'} {Math.abs(diff)} pts
        </span>
      </div>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--purple)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--purple)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#sparkGrad)" />
        <path d={pathD} fill="none" stroke="var(--purple)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {scores.map((s, i) => {
          const x = (i / (scores.length - 1)) * (w - 16) + 8
          const y = h - 8 - ((s - min) / range) * (h - 16)
          return <circle key={i} cx={x} cy={y} r={i === scores.length - 1 ? 4 : 2.5} fill={i === scores.length - 1 ? 'var(--purple)' : 'var(--bg-card)'} stroke="var(--purple)" strokeWidth={1.5} />
        })}
      </svg>
    </div>
  )
}
