import { useEffect, useState } from 'react'

const COLORS = ['#7c3aed', '#a78bfa', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#6366f1']

export default function Confetti({ trigger }) {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    if (!trigger) return
    const list = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      duration: 2.5 + Math.random() * 2,
      delay: Math.random() * 1.2,
      size: 6 + Math.random() * 8,
      rotate: Math.random() > 0.5,
    }))
    setParticles(list)
    const t = setTimeout(() => setParticles([]), 5000)
    return () => clearTimeout(t)
  }, [trigger])

  if (!particles.length) return null

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999 }}>
      {particles.map(p => (
        <div
          key={p.id}
          className="confetti-particle"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.rotate ? '50%' : '2px',
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
