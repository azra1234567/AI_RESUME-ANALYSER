import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FileText, Trash2, TrendingUp, Award, Clock, AlertCircle, Eye, GitCompare } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import SparkLine from '../components/SparkLine.jsx'
import CompareModal from '../components/CompareModal.jsx'
import { getUserAnalyses, deleteAnalysis } from '../lib/supabase.js'
import { useAuth } from '../hooks/useAuth.jsx'

function ScoreBadge({ score }) {
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--red)'
  const bg    = score >= 80 ? 'var(--green-dim)' : score >= 60 ? 'var(--amber-dim)' : 'var(--red-dim)'
  return (
    <span style={{ fontSize: 13, fontWeight: 700, color, background: bg, padding: '3px 10px', borderRadius: 20 }}>{score}</span>
  )
}

export default function Dashboard() {
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCompare, setShowCompare] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user) loadAnalyses()
    else setLoading(false)
  }, [user])

  async function loadAnalyses() {
    setError(''); setLoading(true)
    try {
      const data = await getUserAnalyses(user.id)
      setAnalyses(data || [])
    } catch (err) {
      setError(err.message || 'Failed to load analyses.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this analysis?')) return
    try {
      await deleteAnalysis(id)
      setAnalyses(prev => prev.filter(a => a.id !== id))
    } catch (err) {
      setError(`Could not delete: ${err.message}`)
    }
  }

  const avgScore  = analyses.length ? Math.round(analyses.reduce((s, a) => s + (a.overall_score || 0), 0) / analyses.length) : 0
  const bestScore = analyses.length ? Math.max(...analyses.map(a => a.overall_score || 0)) : 0

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      {showCompare && analyses.length >= 2 && (
        <CompareModal analyses={analyses} onClose={() => setShowCompare(false)} />
      )}

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2.5rem 1.5rem 5rem' }}>

        {/* Header */}
        <div className="fade-up" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4, letterSpacing: '-0.02em' }}>
              Your analyses
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text-2)' }}>
              {analyses.length} resume{analyses.length !== 1 ? 's' : ''} analysed
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {/* Feature 6: Compare */}
            {analyses.length >= 2 && (
              <button onClick={() => setShowCompare(true)} className="btn btn-ghost" style={{ fontSize: 13 }}>
                <GitCompare size={14} /> Compare
              </button>
            )}
            <Link to="/analyse" className="btn btn-primary" style={{ fontSize: 13 }}>
              <Plus size={14} /> New analysis
            </Link>
          </div>
        </div>

        {/* Stats row */}
        {analyses.length > 0 && (
          <div className="fade-up fade-up-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.875rem', marginBottom: '1.25rem' }}>
            {[
              { icon: <FileText size={16} />, label: 'Total',   value: analyses.length },
              { icon: <TrendingUp size={16} />, label: 'Average', value: `${avgScore}` },
              { icon: <Award size={16} />,     label: 'Best',    value: `${bestScore}` },
            ].map((s, i) => (
              <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '1rem 1.25rem' }}>
                <div style={{ width: 36, height: 36, background: 'var(--purple-dim)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple-light)', flexShrink: 0 }}>
                  {s.icon}
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: 'var(--text)', lineHeight: 1.1 }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 1 }}>{s.label}</div>
                </div>
              </div>
            ))}

            {/* Feature 2: Sparkline trend */}
            <SparkLine analyses={analyses} />
          </div>
        )}

        {error && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '11px 13px', background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, marginBottom: '1rem' }}>
            <AlertCircle size={15} color="var(--red)" style={{ flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13, color: 'var(--red)' }}>{error}</span>
          </div>
        )}

        {/* List */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 14 }} />)}
          </div>
        ) : analyses.length === 0 ? (
          <div className="card fade-up" style={{ textAlign: 'center', padding: '3.5rem 2rem' }}>
            <div style={{ width: 56, height: 56, background: 'var(--purple-dim)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <FileText size={24} color="var(--purple-light)" />
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 6 }}>No analyses yet</h3>
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: '1.5rem' }}>Upload your first resume to get started.</p>
            <Link to="/analyse" className="btn btn-primary" style={{ fontSize: 13 }}>
              <Plus size={14} /> Analyse a resume
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {analyses.map((analysis, idx) => (
              <div key={analysis.id} className="card fade-up" style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', animationDelay: `${idx * 0.05}s`, padding: '1rem 1.25rem' }}
                onMouseOver={e => e.currentTarget.style.borderColor = 'var(--border-accent)'}
                onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div style={{ width: 38, height: 38, background: 'rgba(255,255,255,0.04)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={16} color="var(--text-3)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link to={`/result/${analysis.id}`} style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: 'none' }}>
                    {analysis.filename}
                  </Link>
                  <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={10} />
                    {new Date(analysis.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 3 }}>Overall</div>
                    <ScoreBadge score={analysis.overall_score || 0} />
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 3 }}>ATS</div>
                    <ScoreBadge score={analysis.ats_score || 0} />
                  </div>
                  <Link to={`/result/${analysis.id}`} title="View" style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', color: 'var(--text-2)', padding: '6px 8px', display: 'flex', alignItems: 'center', borderRadius: 7, transition: 'all 0.2s', textDecoration: 'none' }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.color = 'var(--purple-light)' }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)' }}>
                    <Eye size={14} />
                  </Link>
                  <button type="button" onClick={() => handleDelete(analysis.id)} title="Delete"
                    style={{ background: 'none', border: '1px solid transparent', color: 'var(--text-3)', cursor: 'pointer', padding: '6px 8px', display: 'flex', alignItems: 'center', borderRadius: 7, transition: 'all 0.2s' }}
                    onMouseOver={e => { e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)'; e.currentTarget.style.background = 'var(--red-dim)' }}
                    onMouseOut={e => { e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = 'none' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
