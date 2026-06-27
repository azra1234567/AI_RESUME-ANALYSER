// Feature 8: Score breakdown radar chart
export default function RadarChart({ scores, size = 220 }) {
  const cx = size / 2
  const cy = size / 2
  const r = size * 0.36

  const axes = Object.keys(scores)
  const n = axes.length
  const angleStep = (2 * Math.PI) / n

  function polar(angle, radius) {
    return {
      x: cx + radius * Math.sin(angle),
      y: cy - radius * Math.cos(angle),
    }
  }

  // Grid rings
  const rings = [0.25, 0.5, 0.75, 1]

  // Data polygon
  const dataPoints = axes.map((key, i) => {
    const val = (scores[key] || 0) / 100
    const angle = i * angleStep
    return polar(angle, r * val)
  })
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z'

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      {/* Grid rings */}
      {rings.map((ring, ri) => {
        const ringPoints = axes.map((_, i) => polar(i * angleStep, r * ring))
        const ringPath = ringPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z'
        return (
          <path
            key={ri}
            d={ringPath}
            fill="none"
            stroke="var(--border)"
            strokeWidth={ring === 1 ? 1.5 : 1}
            opacity={0.6}
          />
        )
      })}

      {/* Axis spokes */}
      {axes.map((_, i) => {
        const tip = polar(i * angleStep, r)
        return (
          <line key={i} x1={cx} y1={cy} x2={tip.x} y2={tip.y}
            stroke="var(--border)" strokeWidth={1} opacity={0.5} />
        )
      })}

      {/* Data fill */}
      <path d={dataPath} fill="rgba(124,58,237,0.18)" stroke="var(--purple)" strokeWidth={2} strokeLinejoin="round" />

      {/* Data dots */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="var(--purple)" stroke="var(--bg-card)" strokeWidth={2} />
      ))}

      {/* Labels */}
      {axes.map((key, i) => {
        const angle = i * angleStep
        const labelR = r + 22
        const lp = polar(angle, labelR)
        const anchor = lp.x < cx - 5 ? 'end' : lp.x > cx + 5 ? 'start' : 'middle'
        const val = scores[key] || 0
        return (
          <g key={i}>
            <text x={lp.x} y={lp.y - 3} textAnchor={anchor} className="radar-label" fontSize={10} fill="var(--text-2)">
              {key}
            </text>
            <text x={lp.x} y={lp.y + 11} textAnchor={anchor} fontSize={11} fontWeight={600} fill="var(--purple-light)">
              {val}
            </text>
          </g>
        )
      })}

      {/* Center dot */}
      <circle cx={cx} cy={cy} r={3} fill="var(--purple-dim)" stroke="var(--purple)" strokeWidth={1.5} />
    </svg>
  )
}
