import { useState, useEffect, useRef } from 'react'
import {
  CheckCircle, AlertCircle, TrendingUp, Target, Award, ArrowLeft,
  Sparkles, RotateCcw, Download, Share2, Copy, Check, FileText, ChevronDown, ChevronUp,
  BookOpen, Briefcase, PenLine, GraduationCap, Wrench
} from 'lucide-react'
import RadarChart from './RadarChart.jsx'
import Confetti from './Confetti.jsx'
import CoverLetterModal from './CoverLetterModal.jsx'

// Feature 4: Keyword highlighting helper
function highlightKeywords(text, keywords = []) {
  if (!keywords.length || !text) return text
  const escaped = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part)
      ? <mark key={i} className="kw-match">{part}</mark>
      : part
  )
}

function ScoreRing({ score, size = 90, strokeWidth = 7 }) {
  const r = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * r
  const pct = (score / 100) * circ
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--red)'

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={strokeWidth} />
      <circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={`${pct} ${circ}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s cubic-bezier(0.34,1.56,0.64,1)', filter: `drop-shadow(0 0 6px ${color}88)` }}
      />
    </svg>
  )
}

function ScoreCard({ label, score, icon }) {
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--red)'
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '1.25rem 1rem', textAlign: 'center' }}>
      <div style={{ position: 'relative', width: 90, height: 90 }}>
        <ScoreRing score={score} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span className="score-value" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color, lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: 9, color: 'var(--text-3)', marginTop: 1 }}>/100</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        {icon}
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>{label}</span>
      </div>
    </div>
  )
}

function CollapsibleCard({ title, count, icon, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="card">
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 'none', padding: 0, color: 'var(--text)', cursor: 'pointer' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {icon}
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>{title}</span>
          {count != null && <span style={{ fontSize: 11, color: 'var(--text-3)' }}>({count})</span>}
        </div>
        {open ? <ChevronUp size={14} color="var(--text-3)" /> : <ChevronDown size={14} color="var(--text-3)" />}
      </button>
      {open && <div style={{ marginTop: '1rem' }}>{children}</div>}
    </div>
  )
}

function PriorityChip({ priority }) {
  const cls = priority === 'High' || priority === 'Critical'
    ? 'chip-red'
    : priority === 'Medium' || priority === 'Important'
      ? 'chip-amber'
      : 'chip-blue'
  return <span className={`chip ${cls}`} style={{ fontSize: 9, padding: '1px 6px' }}>{priority}</span>
}

function StatusChip({ status }) {
  const cls = status === 'Has'
    ? 'chip-green'
    : status === 'Partial'
      ? 'chip-amber'
      : 'chip-red'
  return <span className={`chip ${cls}`} style={{ fontSize: 9, padding: '1px 6px' }}>{status}</span>
}
function Section({ title, items = [], chipClass, icon }) {
  const [open, setOpen] = useState(true)
  if (!items.length) return null
  return (
    <div className="card">
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'none', border: 'none', padding: 0, color: 'var(--text)', cursor: 'pointer' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {icon}
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>{title}</span>
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>({items.length})</span>
        </div>
        {open ? <ChevronUp size={14} color="var(--text-3)" /> : <ChevronDown size={14} color="var(--text-3)" />}
      </button>
      {open && (
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, marginTop: '1rem' }}>
          {items.map((item, i) => (
            <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span className={`chip ${chipClass}`} style={{ marginTop: 2, flexShrink: 0, fontSize: 10 }}>
                {i + 1 < 10 ? `0${i+1}` : i+1}
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.65 }}>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function ResultCard({ result, filename, onReset, resumeText, jobDesc }) {
  const [copied, setCopied] = useState(false)
  const [copiedBullet, setCopiedBullet] = useState(null)
  const [showCoverLetter, setShowCoverLetter] = useState(false)
  const [confettiTrigger, setConfettiTrigger] = useState(false)
  const triggered = useRef(false)

  const overall  = result?.score ?? result?.overall_score ?? result?.overallScore ?? 0
  const ats      = result?.ats_score ?? result?.atsScore ?? 0
  const skills   = result?.skill_gaps ?? result?.skillGaps ?? []
  const strengths = result?.strengths ?? []
  const improve  = result?.improvements ?? result?.suggestions ?? []
  const summary  = result?.summary ?? ''
  const targetRole = result?.targetRole ?? result?.target_role ?? ''
  const level = result?.level ?? ''
  const keywordMatch = result?.keywordMatch ?? result?.keyword_match ?? null
  const atsIssues = result?.atsIssues ?? result?.ats_issues ?? []
  const sectionFeedback = result?.sectionFeedback ?? result?.section_feedback ?? {}
  const correctionAreas = result?.correctionAreas ?? result?.correction_areas ?? []
  const rewrittenBullets = result?.rewrittenBullets ?? result?.rewritten_bullets
    ?? (result?.rewrittenBullet ? [result.rewrittenBullet] : [])
  const jobMarketRequirements = result?.jobMarketRequirements ?? result?.job_market_requirements ?? []
  const courseRecommendations = result?.courseRecommendations ?? result?.course_recommendations ?? []

  const keywords = result?.matched_keywords ?? result?.matchedKeywords
    ?? (skills?.strong ?? [])
  const missing  = result?.missing_keywords ?? result?.missingKeywords
    ?? (skills?.missing ?? [])

  // Formatted improvements to prevent rendering raw objects
  const formattedImprovements = Array.isArray(improve)
    ? improve.map((item, idx) => {
        if (item && typeof item === 'object') {
          return (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 13, color: 'var(--text)' }}>{item.issue}</strong>
                {item.impact && (
                  <span className={`chip ${item.impact === 'High' ? 'chip-red' : item.impact === 'Medium' ? 'chip-amber' : 'chip-blue'}`} style={{ fontSize: 9, padding: '1px 6px' }}>
                    {item.impact} Impact
                  </span>
                )}
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6 }}>{item.fix}</span>
            </div>
          )
        }
        return item
      })
    : []

  // Formatted skills list from object structure
  let formattedSkills = []
  if (skills && typeof skills === 'object' && !Array.isArray(skills)) {
    if (skills.missing?.length) {
      formattedSkills.push(
        <div key="missing" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <strong style={{ fontSize: 13, color: 'var(--text)' }}>Missing Skills</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            {skills.missing.map((s, idx) => <span key={idx} className="chip chip-red" style={{ fontSize: 10 }}>{s}</span>)}
          </div>
        </div>
      )
    }
    if (skills.weak?.length) {
      formattedSkills.push(
        <div key="weak" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <strong style={{ fontSize: 13, color: 'var(--text)' }}>Weak Skills</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            {skills.weak.map((s, idx) => <span key={idx} className="chip chip-amber" style={{ fontSize: 10 }}>{s}</span>)}
          </div>
        </div>
      )
    }
    if (skills.strong?.length) {
      formattedSkills.push(
        <div key="strong" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <strong style={{ fontSize: 13, color: 'var(--text)' }}>Strong Skills</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            {skills.strong.map((s, idx) => <span key={idx} className="chip chip-green" style={{ fontSize: 10 }}>{s}</span>)}
          </div>
        </div>
      )
    }
  } else if (Array.isArray(skills)) {
    formattedSkills = skills
  }

  // Feature 10: Confetti on high score
  useEffect(() => {
    if (!triggered.current && ats >= 80) {
      triggered.current = true
      setTimeout(() => setConfettiTrigger(true), 600)
    }
  }, [ats])

  // Feature 8: Build radar scores
  const radarScores = {
    ATS: ats,
    Skills: result?.skills_score ?? result?.skillsScore ?? Math.round(overall * 0.9),
    Format: result?.format_score ?? result?.formatScore ?? Math.round(overall * 0.95),
    Impact: result?.impact_score ?? result?.impactScore ?? Math.round(overall * 0.85),
    Keywords: result?.keyword_score ?? result?.keywordScore ?? (keywordMatch ?? Math.min(100, keywords.length * 8)),
    Clarity: result?.clarity_score ?? result?.clarityScore ?? Math.round(overall * 0.92),
  }

  async function copyBullet(text, idx) {
    await navigator.clipboard.writeText(text)
    setCopiedBullet(idx)
    setTimeout(() => setCopiedBullet(null), 2000)
  }

  // Feature 3: Export as PDF (print)
  function exportPDF() {
    window.print()
  }

  // Feature 9: Share result link
  async function shareLink() {
    const url = window.location.href
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <>
      <Confetti trigger={confettiTrigger} />
      {showCoverLetter && (
        <CoverLetterModal
          resumeText={resumeText}
          jobDesc={jobDesc}
          targetRole={targetRole}
          onClose={() => setShowCoverLetter(false)}
        />
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <FileText size={16} color="var(--text-3)" />
            <span style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>{filename}</span>
            {ats >= 80 && (
              <span className="chip chip-green">🎉 High ATS Score</span>
            )}
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Analysis Report
          </h1>
          {(targetRole || level) && (
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {targetRole && <span className="chip chip-purple">{targetRole}</span>}
              {level && <span className="chip chip-blue">{level}</span>}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {/* Feature 9: Share */}
          <button onClick={shareLink} className="btn btn-ghost" style={{ fontSize: 12, padding: '7px 12px' }}>
            {copied ? <><Check size={13} /> Copied!</> : <><Share2 size={13} /> Share</>}
          </button>
          {/* Feature 3: Export PDF */}
          <button onClick={exportPDF} className="btn btn-ghost" style={{ fontSize: 12, padding: '7px 12px' }}>
            <Download size={13} /> Export PDF
          </button>
          {/* Feature 5: Cover letter */}
          <button onClick={() => setShowCoverLetter(true)} className="btn btn-primary" style={{ fontSize: 12, padding: '7px 12px' }}>
            <Sparkles size={13} /> Cover letter ideas
          </button>
        </div>
      </div>

      {/* Score cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.875rem', marginBottom: '1.25rem' }}>
        <ScoreCard label="Overall" score={overall} icon={<Award size={13} color="var(--purple-light)" />} />
        <ScoreCard label="ATS Score" score={ats} icon={<Target size={13} color="var(--cyan)" />} />
        {keywordMatch != null && (
          <ScoreCard label="Job Match" score={keywordMatch} icon={<Briefcase size={13} color="var(--blue)" />} />
        )}
        <ScoreCard label="Impact" score={radarScores.Impact} icon={<TrendingUp size={13} color="var(--green)" />} />
        <ScoreCard label="Clarity" score={radarScores.Clarity} icon={<Sparkles size={13} color="var(--amber)" />} />
      </div>

      {/* Feature 8: Radar chart */}
      <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 4 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>Score Breakdown</span>
          <span className="chip chip-purple">Multi-axis</span>
        </div>
        <RadarChart scores={radarScores} size={220} />
      </div>

      {/* Summary */}
      {summary && (
        <div className="card" style={{ marginBottom: '1.25rem', borderColor: 'var(--border-accent)' }}>
          <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.75 }}>{summary}</p>
        </div>
      )}

      {/* Feature 4: Keyword highlights */}
      {(keywords.length > 0 || missing.length > 0) && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
            <Target size={15} color="var(--cyan)" />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>Keyword Analysis</span>
          </div>
          {keywords.length > 0 && (
            <div style={{ marginBottom: '0.75rem' }}>
              <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Matched</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {keywords.map((kw, i) => <span key={i} className="chip chip-green">{kw}</span>)}
              </div>
            </div>
          )}
          {missing.length > 0 && (
            <div>
              <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Missing / Add these</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {missing.map((kw, i) => <span key={i} className="chip chip-amber">{kw}</span>)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collapsible sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', marginBottom: '1.25rem' }}>
        <Section
          title="Strengths"
          items={strengths}
          chipClass="chip-green"
          icon={<CheckCircle size={15} color="var(--green)" />}
        />
        <Section
          title="Improvements"
          items={formattedImprovements}
          chipClass="chip-amber"
          icon={<AlertCircle size={15} color="var(--amber)" />}
        />

        {/* Resume correction areas */}
        {(correctionAreas.length > 0 || Object.keys(sectionFeedback).length > 0 || atsIssues.length > 0) && (
          <CollapsibleCard
            title="Resume Correction Areas"
            count={correctionAreas.length + atsIssues.length}
            icon={<PenLine size={15} color="var(--purple-light)" />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {correctionAreas.map((area, i) => (
                <div key={i} style={{ padding: '12px 14px', background: 'var(--bg-input)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className="chip chip-purple" style={{ fontSize: 10 }}>{area.section}</span>
                    {area.priority && <PriorityChip priority={area.priority} />}
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{area.issue}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.65 }}>{area.suggestion}</p>
                </div>
              ))}

              {Object.entries(sectionFeedback).map(([section, feedback]) => feedback && (
                <div key={section} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span className="chip chip-blue" style={{ fontSize: 10, flexShrink: 0, marginTop: 2, textTransform: 'capitalize' }}>{section}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.65 }}>{feedback}</span>
                </div>
              ))}

              {atsIssues.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  <p style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>ATS Issues</p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {atsIssues.map((issue, i) => (
                      <li key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6 }}>
                        <AlertCircle size={13} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
                        {issue}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CollapsibleCard>
        )}

        {/* Rewritten bullets */}
        {rewrittenBullets.length > 0 && (
          <CollapsibleCard
            title="Suggested Rewrites"
            count={rewrittenBullets.length}
            icon={<Wrench size={15} color="var(--cyan)" />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {rewrittenBullets.map((bullet, i) => (
                <div key={i} style={{ padding: '14px', background: 'var(--bg-input)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  {bullet.section && (
                    <span className="chip chip-cyan" style={{ fontSize: 10, marginBottom: 8, display: 'inline-block' }}>{bullet.section}</span>
                  )}
                  <div style={{ marginBottom: 10 }}>
                    <p style={{ fontSize: 10, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Original</p>
                    <p style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.6, textDecoration: 'line-through', opacity: 0.8 }}>{bullet.original}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: 10, color: 'var(--green)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Improved</p>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <p style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.65, flex: 1 }}>{bullet.improved}</p>
                      <button
                        onClick={() => copyBullet(bullet.improved, i)}
                        className="btn btn-ghost"
                        style={{ fontSize: 11, padding: '4px 8px', flexShrink: 0 }}
                        title="Copy improved bullet"
                      >
                        {copiedBullet === i ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleCard>
        )}

        {/* Job market requirements */}
        {jobMarketRequirements.length > 0 && (
          <CollapsibleCard
            title="Job Market Requirements"
            count={jobMarketRequirements.length}
            icon={<Briefcase size={15} color="var(--blue)" />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {jobMarketRequirements.map((req, i) => (
                <div key={i} style={{ padding: '12px 14px', background: 'var(--bg-input)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                    {req.importance && <PriorityChip priority={req.importance} />}
                    {req.candidateStatus && <StatusChip status={req.candidateStatus} />}
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{req.requirement}</p>
                  {req.marketTrend && (
                    <p style={{ fontSize: 11, color: 'var(--text-3)', lineHeight: 1.5 }}>
                      <TrendingUp size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                      {req.marketTrend}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CollapsibleCard>
        )}

        {/* Course recommendations */}
        {courseRecommendations.length > 0 && (
          <CollapsibleCard
            title="Recommended Courses"
            count={courseRecommendations.length}
            icon={<GraduationCap size={15} color="var(--green)" />}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {courseRecommendations.map((course, i) => (
                <div key={i} style={{ padding: '12px 14px', background: 'var(--bg-input)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className="chip chip-green" style={{ fontSize: 10 }}>{course.skill}</span>
                    {course.platform && <span className="chip chip-blue" style={{ fontSize: 10 }}>{course.platform}</span>}
                    {course.level && <span className="chip chip-amber" style={{ fontSize: 10 }}>{course.level}</span>}
                    {course.duration && <span style={{ fontSize: 10, color: 'var(--text-3)' }}>{course.duration}</span>}
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
                    <BookOpen size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} />
                    {course.courseName}
                  </p>
                  {course.why && (
                    <p style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.65 }}>{course.why}</p>
                  )}
                </div>
              ))}
            </div>
          </CollapsibleCard>
        )}

        <Section
          title="Skill Gaps"
          items={formattedSkills}
          chipClass="chip-red"
          icon={<TrendingUp size={15} color="var(--red)" />}
        />
      </div>

      {/* Reset */}
      <button onClick={onReset} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
        <RotateCcw size={14} /> Analyse another resume
      </button>
    </>
  )
}
