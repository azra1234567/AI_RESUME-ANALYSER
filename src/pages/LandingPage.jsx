import { Link } from 'react-router-dom'
import { Zap, Target, TrendingUp, Shield, ArrowRight, Sparkles, FileText, BarChart3 } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'

const FEATURES = [
  { icon: <Sparkles size={19} />, title: 'AI-Powered Feedback',    desc: 'Claude analyses every section and gives specific, actionable advice — not generic tips.' },
  { icon: <Target size={19} />,   title: 'ATS Compatibility Score', desc: 'See exactly how your resume performs against Applicant Tracking Systems before you apply.' },
  { icon: <TrendingUp size={19} />, title: 'Skill Gap Analysis',   desc: 'Know which skills to add, which to strengthen, and which already stand out.' },
  { icon: <BarChart3 size={19} />, title: 'Score Breakdown Radar', desc: 'Visualise your scores across 6 dimensions: ATS, Skills, Format, Impact, Keywords, Clarity.' },
  { icon: <FileText size={19} />, title: 'Cover Letter Ideas', desc: 'Get 10 unique cover letter styles — classic, bold, storytelling, concise, and more — tailored to your resume.' },
  { icon: <Shield size={19} />,   title: 'Secure & Private',       desc: 'Your resume is processed securely. Auth powered by Supabase, analysis by Claude AI.' },
]

const STATS = [
  { value: '93%',   label: 'Interview rate lift' },
  { value: '< 30s', label: 'Analysis time' },
  { value: '10+',   label: 'New features' },
  { value: 'Free',  label: 'To get started' },
]

const STEPS = [
  { n: '01', title: 'Upload',   desc: 'Drop your PDF or paste plain text.' },
  { n: '02', title: 'Analyse',  desc: 'Claude scans every section in ~20 seconds.' },
  { n: '03', title: 'Improve',  desc: 'Get scores, gaps, keywords, and a cover letter.' },
]

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />

      {/* Hero */}
      <section style={{ maxWidth: 780, margin: '0 auto', padding: '5.5rem 1.5rem 5rem', textAlign: 'center' }}>
        <div className="fade-up" style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          padding: '5px 14px', borderRadius: 20,
          background: 'var(--purple-dim)', border: '1px solid var(--border-accent)',
          marginBottom: '1.75rem'
        }}>
          <Zap size={12} color="var(--purple-light)" />
          <span style={{ fontSize: 12, color: 'var(--purple-light)', fontWeight: 600, letterSpacing: '0.03em' }}></span>
        </div>

        <h1 className="fade-up fade-up-delay-1" style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.2rem, 6.5vw, 3.8rem)',
          fontWeight: 800, lineHeight: 1.08,
          marginBottom: '1.25rem', letterSpacing: '-0.03em'
        }}>
          Your resume,{' '}
          <span style={{
            background: 'linear-gradient(135deg, #7c3aed 20%, #06b6d4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            actually analysed.
          </span>
        </h1>

        <p className="fade-up fade-up-delay-2" style={{
          fontSize: 17, color: 'var(--text-2)', lineHeight: 1.75,
          maxWidth: 500, margin: '0 auto 2.75rem', fontWeight: 300
        }}>
          ATS score, skill gaps, keyword analysis, cover letter, and 10+ improvements — in under 30 seconds.
        </p>

        <div className="fade-up fade-up-delay-3" style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/auth" className="btn btn-primary" style={{ padding: '12px 26px', fontSize: 15, borderRadius: 12 }}>
            Analyse my resume <ArrowRight size={16} />
          </Link>
          <Link to="/auth" className="btn btn-ghost" style={{ padding: '12px 26px', fontSize: 15, borderRadius: 12 }}>
            Sign in
          </Link>
        </div>
      </section>

      {/* Stats strip */}
      <section style={{ maxWidth: 900, margin: '0 auto', padding: '0 1.5rem 5rem' }}>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '1px', background: 'var(--border)',
          borderRadius: 'var(--radius-xl)', overflow: 'hidden',
          border: '1px solid var(--border)'
        }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ background: 'var(--bg-card)', padding: '1.5rem 1rem', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, color: 'var(--text)', marginBottom: 4, letterSpacing: '-0.02em' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ maxWidth: 780, margin: '0 auto', padding: '0 1.5rem 5.5rem' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple-light)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'center', marginBottom: '1rem' }}>How it works</p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, textAlign: 'center', marginBottom: '2.5rem', letterSpacing: '-0.02em' }}>
          Three steps to a better resume
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {STEPS.map((step, i) => (
            <div key={i} className="card fade-up" style={{ animationDelay: `${i * 0.1}s`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 800, color: 'var(--purple-dim)', lineHeight: 1, marginBottom: '0.75rem', letterSpacing: '-0.04em' }}>{step.n}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 5, fontFamily: 'var(--font-display)' }}>{step.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.65 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section style={{ maxWidth: 960, margin: '0 auto', padding: '0 1.5rem 6rem' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--purple-light)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'center', marginBottom: '1rem' }}>Features</p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, textAlign: 'center', marginBottom: '2.5rem', letterSpacing: '-0.02em' }}>
          Everything you need to land the interview
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="card fade-up" style={{ animationDelay: `${i * 0.07}s`, transition: 'transform 0.2s, border-color 0.2s' }}
              onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.transform = 'translateY(-3px)' }}
              onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}>
              <div style={{ width: 40, height: 40, background: 'var(--purple-dim)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--purple-light)', marginBottom: '0.875rem' }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 5, fontFamily: 'var(--font-display)' }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: 620, margin: '0 auto 6rem', padding: '0 1.5rem' }}>
        <div className="card" style={{
          textAlign: 'center', padding: '2.5rem',
          borderColor: 'var(--border-accent)',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(6,182,212,0.04))',
          animation: 'glow 4s ease-in-out infinite'
        }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 8, letterSpacing: '-0.02em' }}>
            Ready to stand out?
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: '1.75rem' }}>
            Takes 30 seconds. No credit card required.
          </p>
          <Link to="/auth" className="btn btn-primary" style={{ padding: '12px 26px', fontSize: 14, borderRadius: 12 }}>
            Get started free <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border)', padding: '1.75rem 1.5rem', textAlign: 'center', fontSize: 12, color: 'var(--text-3)' }}>
        
      </footer>
    </div>
  )
}
