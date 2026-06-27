import { useState, useEffect } from 'react'
import { Lightbulb, ChevronLeft, ChevronRight } from 'lucide-react'

// Feature 7: Resume tips carousel
const TIPS = [
  'Use strong action verbs like "led", "built", "reduced", "increased" to start each bullet point.',
  'Quantify achievements where possible — "increased sales by 32%" beats "improved sales".',
  'Tailor your resume for each job by mirroring keywords from the job description.',
  'Keep your resume to 1 page if you have under 10 years of experience.',
  'Place your most impressive accomplishment at the top of each role, not at the bottom.',
  'Avoid generic phrases like "team player" and "hard worker" — show, don\'t tell.',
  'Use consistent date formats (e.g. Jan 2022 – Mar 2024) throughout your resume.',
  'Include a Skills section with relevant tools, languages, and certifications.',
  'Ensure your email address is professional — ideally firstname.lastname@domain.com.',
  'Save and submit your resume as a PDF unless the job posting specifies otherwise.',
]

export default function TipsCarousel() {
  const [idx, setIdx] = useState(0)
  const [key, setKey] = useState(0)

  useEffect(() => {
    const t = setInterval(() => {
      setIdx(i => (i + 1) % TIPS.length)
      setKey(k => k + 1)
    }, 6000)
    return () => clearInterval(t)
  }, [])

  function prev() { setIdx(i => (i - 1 + TIPS.length) % TIPS.length); setKey(k => k + 1) }
  function next() { setIdx(i => (i + 1) % TIPS.length); setKey(k => k + 1) }

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <Lightbulb size={13} color="var(--amber)" />
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Resume Tip</span>
        <span style={{ fontSize: 11, color: 'var(--text-3)', marginLeft: 'auto' }}>{idx + 1}/{TIPS.length}</span>
      </div>
      <div className="tip-card" key={key}>
        {TIPS[idx]}
      </div>
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 8 }}>
        <button onClick={prev} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }}><ChevronLeft size={13} /></button>
        <button onClick={next} className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }}><ChevronRight size={13} /></button>
      </div>
    </div>
  )
}
