import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Zap, LayoutDashboard, LogOut, Sun, Moon, PlusCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.jsx'
import { useTheme } from '../hooks/useTheme.jsx'
import { signOut } from '../lib/supabase.js'

export default function Navbar() {
  const { user } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'var(--nav-bg)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{
        maxWidth: 1100, margin: '0 auto',
        padding: '0 1.5rem',
        height: 56,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none' }}>
          <div style={{
            width: 30, height: 30,
            background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(124,58,237,0.4)'
          }}>
            <Zap size={15} color="#fff" strokeWidth={2.5} />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, color: 'var(--text)', letterSpacing: '-0.02em' }}>
            Resume<span style={{ color: 'var(--purple)' }}>AI</span>
          </span>
        </Link>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {/* Theme toggle - Feature 1 */}
          <button
            onClick={toggle}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            style={{
              width: 34, height: 34,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--bg-hover)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              color: 'var(--text-2)',
              transition: 'all 0.2s'
            }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="btn btn-ghost"
                style={{
                  fontSize: 13, padding: '7px 14px',
                  color: isActive('/dashboard') ? 'var(--purple-light)' : 'var(--text-2)',
                  borderColor: isActive('/dashboard') ? 'var(--border-accent)' : 'var(--border)',
                }}
              >
                <LayoutDashboard size={14} /> Dashboard
              </Link>
              <Link
                to="/analyse"
                className="btn btn-primary"
                style={{ fontSize: 13, padding: '7px 14px' }}
              >
                <PlusCircle size={14} /> Analyse
              </Link>
              <button
                onClick={handleSignOut}
                style={{
                  width: 34, height: 34,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  color: 'var(--text-3)',
                  transition: 'all 0.2s'
                }}
                title="Sign out"
                onMouseOver={e => { e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)' }}
                onMouseOut={e => { e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.borderColor = 'var(--border)' }}
              >
                <LogOut size={14} />
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn btn-ghost" style={{ fontSize: 13, padding: '7px 14px' }}>Sign in</Link>
              <Link to="/auth" className="btn btn-primary" style={{ fontSize: 13, padding: '7px 14px' }}>Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
