import { X, TrendingUp, TrendingDown, Minus } from 'lucide-react'

// Feature 6: Resume comparison side-by-side
export default function CompareModal({ analyses, onClose }) {
  if (analyses.length < 2) return null

  const [a, b] = analyses.slice(-2) // compare last two

  function ScoreCol({ label, scoreA, scoreB }) {
    const diff = scoreA - scoreB
    const Icon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus
    const color = diff > 0 ? 'var(--green)' : diff < 0 ? 'var(--red)' : 'var(--text-3)'
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
        <span style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 500 }}>{label}</span>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <ScorePill val={scoreA} />
          <Icon size={13} color={color} />
          <ScorePill val={scoreB} />
        </div>
      </div>
    )
  }

  function ScorePill({ val }) {
    const c = val >= 80 ? 'var(--green)' : val >= 60 ? 'var(--amber)' : 'var(--red)'
    const bg = val >= 80 ? 'var(--green-dim)' : val >= 60 ? 'var(--amber-dim)' : 'var(--red-dim)'
    return (
      <span style={{ fontSize: 14, fontWeight: 700, color: c, background: bg, padding: '2px 10px', borderRadius: 20 }}>{val}</span>
    )
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>Resume Comparison</h2>
          <button onClick={onClose} style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)' }}>
            <X size={15} />
          </button>
        </div>

        {/* Column headers */}
        <div className="compare-grid" style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', padding: '0 0 6px', borderBottom: '2px solid var(--purple)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.filename}</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', padding: '0 0 6px', borderBottom: '2px solid var(--cyan)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.filename}</div>
        </div>

        <ScoreCol label="Overall Score" scoreA={a.overall_score || 0} scoreB={b.overall_score || 0} />
        <ScoreCol label="ATS Score"     scoreA={a.ats_score || 0}     scoreB={b.ats_score || 0} />

        <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: '1rem', textAlign: 'center' }}>
          Comparing your two most recent analyses
        </p>
      </div>
    </div>
  )
}
