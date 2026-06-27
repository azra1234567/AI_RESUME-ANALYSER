import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Zap, Mail, Lock, AlertCircle, Chrome, Eye, EyeOff } from 'lucide-react'
import { signIn, signUp, signInWithGoogle } from '../lib/supabase.js'
import { useAuth } from '../hooks/useAuth.jsx'

export default function AuthPage() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => { if (user) navigate('/dashboard') }, [user, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setSuccess('')
    const normalizedEmail = email.trim()
    if (!normalizedEmail || !password) { setError('Please fill in all fields.'); return }
    if (mode === 'signup' && password.length < 6) { setError('Password must be at least 6 characters.'); return }

    setLoading(true)
    try {
      if (mode === 'signup') {
        const data = await signUp(normalizedEmail, password)
        if (data.user && data.user.identities?.length === 0) {
          throw new Error('An account with this email already exists. Please sign in instead.')
        }
        if (data.session) { navigate('/dashboard'); return }
        setSuccess('Account created! Check your email to confirm, then sign in.')
        setMode('signin')
      } else {
        await signIn(normalizedEmail, password)
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setError(''); setSuccess('')
    try { await signInWithGoogle() } catch (err) { setError(err.message) }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: '1.5rem',
      background: 'var(--bg)'
    }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 600, background: 'radial-gradient(circle, rgba(124,58,237,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: '2rem', textDecoration: 'none' }}>
        <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(124,58,237,0.4)' }}>
          <Zap size={17} color="#fff" strokeWidth={2.5} />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, color: 'var(--text)', letterSpacing: '-0.02em' }}>
          Resume<span style={{ color: 'var(--purple)' }}>AI</span>
        </span>
      </Link>

      {/* Card */}
      <div className="card fade-up" style={{ width: '100%', maxWidth: 420, padding: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, marginBottom: 4, letterSpacing: '-0.02em' }}>
          {mode === 'signin' ? 'Welcome back' : 'Create account'}
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: '1.75rem' }}>
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button type="button"
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setSuccess('') }}
            style={{ background: 'none', border: 'none', color: 'var(--purple-light)', fontWeight: 600, fontSize: 13, cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
            {mode === 'signin' ? 'Sign up free' : 'Sign in'}
          </button>
        </p>

        {/* Google */}
        <button type="button" onClick={handleGoogle} disabled={loading}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9,
            padding: '11px', borderRadius: 10, background: 'var(--bg-input)',
            border: '1px solid var(--border)', color: 'var(--text)', fontSize: 13, fontWeight: 500,
            marginBottom: '1.25rem', transition: 'all 0.2s',
            opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer'
          }}
          onMouseOver={e => e.currentTarget.style.background = 'var(--bg-hover)'}
          onMouseOut={e => e.currentTarget.style.background = 'var(--bg-input)'}>
          <Chrome size={16} /> Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.25rem' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span style={{ fontSize: 12, color: 'var(--text-3)' }}>or email</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Field icon={<Mail size={14} />} type="email" placeholder="Email address" value={email} onChange={setEmail} disabled={loading} />
          <PasswordField
            placeholder={mode === 'signin' ? 'Password' : 'Password (6+ characters)'}
            value={password} onChange={setPassword} disabled={loading}
            show={showPw} onToggle={() => setShowPw(s => !s)}
          />

          {error && (
            <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start', padding: '10px 12px', background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8 }}>
              <AlertCircle size={14} color="var(--red)" style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 12, color: 'var(--red)' }}>{error}</span>
            </div>
          )}
          {success && (
            <div style={{ padding: '10px 12px', background: 'var(--green-dim)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, fontSize: 12, color: 'var(--green)' }}>
              {success}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 14, borderRadius: 10, marginTop: 4, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading && <div style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />}
            {loading ? 'Working...' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </div>

      <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: '1.25rem', textAlign: 'center' }}>
        By continuing you agree to our Terms of Service and Privacy Policy.
      </p>
    </div>
  )
}

function Field({ icon, type, placeholder, value, onChange, disabled }) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ position: 'relative', opacity: disabled ? 0.6 : 1 }}>
      <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none', display: 'flex' }}>{icon}</span>
      <input type={type} placeholder={placeholder} value={value}
        onChange={e => onChange(e.target.value)} disabled={disabled}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          width: '100%', padding: '11px 12px 11px 36px',
          background: 'var(--bg-input)', border: '1px solid',
          borderColor: focused ? 'var(--purple)' : 'var(--border)',
          borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none',
          transition: 'all 0.2s',
          boxShadow: focused ? '0 0 0 3px var(--purple-dim)' : 'none',
          cursor: disabled ? 'not-allowed' : 'text'
        }}
      />
    </div>
  )
}

function PasswordField({ placeholder, value, onChange, disabled, show, onToggle }) {
  const [focused, setFocused] = useState(false)
  return (
    <div style={{ position: 'relative', opacity: disabled ? 0.6 : 1 }}>
      <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none', display: 'flex' }}><Lock size={14} /></span>
      <input type={show ? 'text' : 'password'} placeholder={placeholder} value={value}
        onChange={e => onChange(e.target.value)} disabled={disabled}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          width: '100%', padding: '11px 40px 11px 36px',
          background: 'var(--bg-input)', border: '1px solid',
          borderColor: focused ? 'var(--purple)' : 'var(--border)',
          borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none',
          transition: 'all 0.2s',
          boxShadow: focused ? '0 0 0 3px var(--purple-dim)' : 'none'
        }}
      />
      <button type="button" onClick={onToggle} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex', padding: 4 }}>
        {show ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    </div>
  )
}
