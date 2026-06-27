import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import UploadZone from '../components/UploadZone.jsx'
import ResultCard from '../components/ResultCard.jsx'
import TipsCarousel from '../components/TipsCarousel.jsx'
import { extractTextFromFile } from '../lib/pdfParser.js'
import { analyseResume } from '../lib/analyser.js'
import { saveAnalysis } from '../lib/supabase.js'
import { useAuth } from '../hooks/useAuth.jsx'

const LOADING_STAGES = [
  'Parsing your resume...',
  'Checking ATS compatibility...',
  'Analysing skill gaps...',
  'Reviewing job market requirements...',
  'Finding course recommendations...',
  'Generating correction suggestions...',
  'Compiling your report...',
]

export default function AnalysePage() {
  const [file, setFile] = useState(null)
  const [resumeText, setResumeText] = useState('')
  const [jobDesc, setJobDesc] = useState('')
  const [targetRole, setTargetRole] = useState('')
  const [showJobInput, setShowJobInput] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState(0)
  const [textareaFocused, setTextareaFocused] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  async function handleAnalyse() {
    if (!file) { setError('Please upload a resume first.'); return }
    setError(''); setLoading(true); setLoadingStage(0)

    const interval = setInterval(() => {
      setLoadingStage(prev => Math.min(prev + 1, LOADING_STAGES.length - 1))
    }, 1800)

    try {
      const text = await extractTextFromFile(file)
      if (!text || text.length < 100) throw new Error('Could not extract text. Make sure the PDF is not scanned/image-only.')
      setResumeText(text)

      const analysis = await analyseResume(text, jobDesc, targetRole)
      setResult(analysis)

      try {
        await saveAnalysis(user.id, file.name, analysis)
      } catch (dbErr) {
        console.warn('Could not save to database:', dbErr.message)
      }
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.')
    } finally {
      clearInterval(interval)
      setLoading(false)
    }
  }

  function reset() {
    setFile(null); setResult(null); setError(''); setJobDesc(''); setTargetRole(''); setResumeText('')
  }

  const pct = Math.round((loadingStage / (LOADING_STAGES.length - 1)) * 100)

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '2.5rem 1.5rem 5rem' }}>

        {!result ? (
          <>
            <div className="fade-up" style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 6, letterSpacing: '-0.02em' }}>
                Analyse your resume
              </h1>
              <p style={{ fontSize: 14, color: 'var(--text-2)' }}>
                Upload a PDF or text file and get AI feedback in under 30 seconds.
              </p>
            </div>

            {/* Feature 7: Tips carousel */}
            <div className="fade-up fade-up-delay-1">
              <TipsCarousel />
            </div>

            {/* Upload */}
            <div className="card fade-up fade-up-delay-2" style={{ marginBottom: '1rem' }}>
              <UploadZone onFileAccepted={setFile} file={file} onRemove={() => setFile(null)} />
            </div>

            {/* Target role + optional job description */}
            <div className="card fade-up fade-up-delay-3" style={{ marginBottom: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: 'var(--text)' }}>
                  Target role
                  <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 400 }}> (optional — tailors market insights & courses)</span>
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={e => setTargetRole(e.target.value)}
                  placeholder="e.g. Frontend Engineer, Data Analyst, Product Manager"
                  style={{
                    width: '100%', background: 'var(--bg-input)', border: '1px solid var(--border)',
                    borderRadius: 10, color: 'var(--text)', fontSize: 13, padding: '10px 12px',
                    outline: 'none', transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--purple)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              <button onClick={() => setShowJobInput(!showJobInput)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 'none', color: 'var(--text)', fontSize: 14, fontWeight: 500, cursor: 'pointer', padding: 0 }}>
                <span>
                  Add job description
                  <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 400 }}> (optional — improves keyword matching)</span>
                </span>
                {showJobInput ? <ChevronUp size={15} color="var(--text-3)" /> : <ChevronDown size={15} color="var(--text-3)" />}
              </button>
              {showJobInput && (
                <textarea
                  value={jobDesc}
                  onChange={e => setJobDesc(e.target.value)}
                  placeholder="Paste the job description here..."
                  onFocus={() => setTextareaFocused(true)}
                  onBlur={() => setTextareaFocused(false)}
                  style={{
                    width: '100%', marginTop: '1rem', minHeight: 140,
                    background: 'var(--bg-input)', border: '1px solid',
                    borderColor: textareaFocused ? 'var(--purple)' : 'var(--border)',
                    borderRadius: 10, color: 'var(--text)', fontSize: 13, padding: '10px 12px',
                    resize: 'vertical', outline: 'none', transition: 'all 0.2s', lineHeight: 1.65,
                    boxShadow: textareaFocused ? '0 0 0 3px var(--purple-dim)' : 'none'
                  }}
                />
              )}
            </div>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', gap: 8, padding: '12px 14px', background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, marginBottom: '1rem', fontSize: 13, color: 'var(--red)', alignItems: 'flex-start' }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} /> {error}
              </div>
            )}

            {/* Analyse button */}
            <button onClick={handleAnalyse} disabled={loading || !file}
              className={file && !loading ? 'btn btn-primary' : 'btn'}
              style={{
                width: '100%', padding: '14px', borderRadius: 12,
                background: loading || !file ? 'rgba(124,58,237,0.35)' : 'var(--purple)',
                color: '#fff', fontWeight: 700, fontSize: 15, border: 'none',
                cursor: loading || !file ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                boxShadow: file && !loading ? '0 0 32px var(--purple-glow)' : 'none',
                transition: 'all 0.2s', letterSpacing: '-0.01em'
              }}>
              {loading ? (
                <>
                  <div style={{ width: 16, height: 16, border: '2.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  {LOADING_STAGES[loadingStage]}
                </>
              ) : (
                <><Sparkles size={17} /> Analyse resume</>
              )}
            </button>

            {loading && (
              <div style={{ marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', gap: 5, marginBottom: 8 }}>
                  {LOADING_STAGES.map((_, i) => (
                    <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= loadingStage ? 'var(--purple)' : 'var(--border)', transition: 'background 0.5s', boxShadow: i === loadingStage ? '0 0 8px var(--purple-glow)' : 'none' }} />
                  ))}
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-3)', textAlign: 'center' }}>{pct}% complete</p>
              </div>
            )}
          </>
        ) : (
          <ResultCard result={result} filename={file?.name} onReset={reset} resumeText={resumeText} jobDesc={jobDesc} />
        )}
      </div>
    </div>
  )
}
