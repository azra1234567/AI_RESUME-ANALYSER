export default function ScoreRing({ score, size = 120, label = 'Score', color }) {
  const r = (size / 2) - 8
  const circumference = 2 * Math.PI * r
  const pct = Math.min(100, Math.max(0, score))
  const offset = circumference - (pct / 100) * circumference

  const getColor = () => {
    if (color) return color
    if (pct >= 80) return '#10b981'
    if (pct >= 60) return '#f59e0b'
    return '#ef4444'
  }

  const getGrade = () => {
    if (pct >= 90) return 'Excellent'
    if (pct >= 80) return 'Great'
    if (pct >= 70) return 'Good'
    if (pct >= 60) return 'Fair'
    if (pct >= 50) return 'Needs work'
    return 'Poor'
  }

  const c = getColor()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={7}
          />
          {/* Progress */}
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke={c} strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        {/* Centre text */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <span style={{ fontSize: size * 0.22, fontWeight: 700, color: c, fontFamily: 'var(--font-display)', lineHeight: 1 }} className="score-value">
            {pct}
          </span>
          <span style={{ fontSize: size * 0.1, color: 'var(--text-3)', marginTop: 1 }}>/100</span>
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 11, color: c, fontWeight: 600 }}>{getGrade()}</div>
      </div>
    </div>
  )
}
