import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import Navbar from '../components/Navbar.jsx'
import ResultCard from '../components/ResultCard.jsx'

export default function ResultPage() {
  const { id } = useParams()
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true); setError('')
      try {
        const { data, error } = await supabase
          .from('analyses').select('*').eq('id', id).single()
        if (cancelled) return
        if (error || !data) { setError('This analysis could not be found, or you do not have access to it.'); return }
        setAnalysis(data)
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load this analysis.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id, navigate])

  if (loading) return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 760, margin: '2rem auto', padding: '0 1.5rem', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 14 }} />)}
      </div>
    </div>
  )

  if (error) return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ width: 52, height: 52, background: 'var(--red-dim)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <AlertCircle size={24} color="var(--red)" />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Result unavailable</h1>
          <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: '1.5rem' }}>{error}</p>
          <Link to="/dashboard" className="btn btn-primary">
            <ArrowLeft size={14} /> Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '2.5rem 1.5rem 5rem' }}>
        <ResultCard
          result={analysis.result_json}
          filename={analysis.filename}
          onReset={() => navigate('/analyse')}
        />
      </div>
    </div>
  )
}
