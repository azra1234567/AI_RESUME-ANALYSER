import { useState } from 'react'
import { X, Sparkles, Copy, Check, ChevronLeft, ChevronRight } from 'lucide-react'

const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_KEY
const HAS_BROWSER_ANTHROPIC_KEY = ANTHROPIC_KEY && ANTHROPIC_KEY !== 'sk-ant-your-key-here'
const HAS_LOCAL_ANTHROPIC_KEY = typeof __HAS_ANTHROPIC_PROXY_KEY__ !== 'undefined' && __HAS_ANTHROPIC_PROXY_KEY__
const ANTHROPIC_ENDPOINT = import.meta.env.DEV
  ? '/api/anthropic/messages'
  : 'https://api.anthropic.com/v1/messages'
const isMock = import.meta.env.DEV ? !HAS_LOCAL_ANTHROPIC_KEY : !HAS_BROWSER_ANTHROPIC_KEY

const STYLES = [
  'Classic Professional',
  'Achievement-Focused',
  'Passion & Culture Fit',
  'Problem-Solver',
  'Storytelling',
  'Skills-Match Direct',
  'Career Pivot',
  'Bold & Confident',
  'Concise & Punchy',
  'Creative Hook',
]

function anthropicHeaders() {
  const headers = { 'content-type': 'application/json' }
  if (!import.meta.env.DEV) {
    headers['x-api-key'] = ANTHROPIC_KEY
    headers['anthropic-version'] = '2023-06-01'
    headers['anthropic-dangerous-direct-browser-access'] = 'true'
  }
  return headers
}

function buildPrompt(resumeText, jobDesc, targetRole) {
  return `You are an expert career coach. Based on the resume and job description below, write exactly 10 DISTINCT cover letter variations. Each must use a different angle, tone, or structure — not minor rewrites of the same letter.

${targetRole ? `TARGET ROLE: ${targetRole}\n` : ''}${jobDesc ? `JOB DESCRIPTION:\n${jobDesc}\n\n` : ''}RESUME:
${resumeText?.slice(0, 2500) || 'No resume text provided'}

Return ONLY valid JSON — no markdown, no explanation:
{
  "ideas": [
    {
      "style": "<one of: Classic Professional | Achievement-Focused | Passion & Culture Fit | Problem-Solver | Storytelling | Skills-Match Direct | Career Pivot | Bold & Confident | Concise & Punchy | Creative Hook>",
      "hook": "<1 sentence describing the opening angle>",
      "letter": "<full cover letter, 3-4 paragraphs, ready to send>"
    }
  ]
}

Requirements:
- Provide exactly 10 items, one per style listed above.
- Each letter must feel genuinely different (structure, opening, emphasis).
- Reference specific details from the resume — no generic filler.
- Be confident and professional; avoid clichés like "I am writing to apply."
- If no job description, write general letters tailored to the inferred role.`
}

function parseIdeas(text) {
  const clean = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
  const parsed = JSON.parse(clean)
  const ideas = parsed.ideas ?? parsed
  if (!Array.isArray(ideas) || ideas.length === 0) throw new Error('Invalid response')
  return ideas.slice(0, 10).map((item, i) => ({
    style: item.style || STYLES[i] || `Variation ${i + 1}`,
    hook: item.hook || '',
    letter: item.letter || item.text || '',
  }))
}

function mockIdeas(resumeText, jobDesc, targetRole) {
  let name = 'Candidate'
  const emailMatch = resumeText?.match(/([a-zA-Z0-9._-]+)@([a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/)
  if (emailMatch?.[1]) {
    const prefix = emailMatch[1].split(/[._]/)[0]
    name = prefix.charAt(0).toUpperCase() + prefix.slice(1)
  }

  const skills = ['React', 'JavaScript', 'TypeScript', 'Python', 'SQL', 'Git']
    .filter(s => resumeText?.toLowerCase().includes(s.toLowerCase()))
  const skillStr = skills.length ? skills.slice(0, 3).join(', ') : 'modern web technologies'
  const role = targetRole || 'Software Engineer'
  const company = jobDesc?.match(/(?:at|@)\s+([A-Z][A-Za-z0-9&\s]+)/)?.[1]?.trim() || 'your organisation'

  const templates = [
    {
      style: 'Classic Professional',
      hook: 'Opens with direct interest and relevant experience summary.',
      letter: `Dear Hiring Manager,

I am pleased to submit my application for the ${role} position at ${company}. My experience with ${skillStr} aligns closely with the requirements outlined in your job description.

Throughout my career, I have delivered reliable, well-tested solutions while collaborating effectively across engineering and product teams. I am confident my technical background and professional approach would allow me to contribute meaningfully from day one.

I would welcome the opportunity to discuss how my qualifications match your team's needs. Thank you for your consideration.

Sincerely,
${name}`,
    },
    {
      style: 'Achievement-Focused',
      hook: 'Leads with measurable results and quantified impact.',
      letter: `Dear Hiring Team,

When I saw the ${role} opening at ${company}, I recognised an opportunity to bring proven results to your team. In recent roles, I have consistently improved delivery speed, code quality, and user-facing outcomes using ${skillStr}.

Rather than listing responsibilities, I focus on outcomes: shipping features ahead of schedule, reducing bugs in production, and building systems that scale. That results-first mindset is what I would bring to this role.

I am eager to discuss specific projects where my track record maps directly to your goals.

Best regards,
${name}`,
    },
    {
      style: 'Passion & Culture Fit',
      hook: 'Emphasises motivation, values alignment, and genuine enthusiasm.',
      letter: `Dear ${company} Team,

What draws me to the ${role} role is not just the technical challenge — it is the chance to work somewhere that values thoughtful engineering and continuous improvement. That resonates deeply with how I approach my work with ${skillStr}.

I thrive in environments where curiosity is encouraged and where engineers own outcomes end-to-end. Your team's focus on quality and collaboration is exactly the kind of culture where I do my best work.

I would love to share why this role feels like the right next step for me.

Warm regards,
${name}`,
    },
    {
      style: 'Problem-Solver',
      hook: 'Frames the candidate as someone who fixes real business problems.',
      letter: `Dear Hiring Manager,

Every team hiring a ${role} is solving a specific problem — whether that is velocity, reliability, or user experience. My background in ${skillStr} has trained me to diagnose bottlenecks quickly and ship practical fixes that stick.

I do not just write code; I ask why a feature matters, who it serves, and how to measure success. That approach has helped me deliver solutions that reduce friction for users and for fellow developers.

I would appreciate the chance to explore how I can help ${company} solve its current engineering challenges.

Sincerely,
${name}`,
    },
    {
      style: 'Storytelling',
      hook: 'Opens with a brief narrative moment that illustrates capability.',
      letter: `Dear Hiring Team,

The moment I knew I wanted to grow as a ${role} was when a single refactor — built with ${skillStr} — cut page load time in half and changed how users interacted with the product. That experience taught me that small, intentional improvements compound into major impact.

Since then, I have sought roles where I can combine technical depth with empathy for the end user. Your opening at ${company} feels like the natural next chapter in that journey.

Thank you for reading my story. I hope we can continue the conversation.

Best,
${name}`,
    },
    {
      style: 'Skills-Match Direct',
      hook: 'Maps resume skills line-by-line to job requirements.',
      letter: `Dear Hiring Manager,

Your ${role} posting calls for strong proficiency in areas where I have hands-on experience: ${skillStr}. I want to be direct about the fit — my resume reflects exactly the stack and workflows your team describes.

I am comfortable owning features from design review through deployment, writing maintainable code, and communicating trade-offs clearly. These are not aspirational skills for me; they are what I do every week.

I am ready to hit the ground running at ${company} and would value a conversation about next steps.

Regards,
${name}`,
    },
    {
      style: 'Career Pivot',
      hook: 'Highlights transferable skills and growth trajectory.',
      letter: `Dear ${company} Team,

My path toward the ${role} role has been deliberate — each step built on the last, from foundational work with ${skillStr} to increasingly complex, user-facing projects. I am not chasing a title; I am pursuing work where I can keep growing while delivering real value.

What I bring is adaptability: the ability to learn new tools quickly, collaborate across disciplines, and stay focused on outcomes when priorities shift.

I believe ${company} is the right place to apply that growth mindset, and I would welcome a discussion.

Sincerely,
${name}`,
    },
    {
      style: 'Bold & Confident',
      hook: 'Strong, assertive tone without arrogance.',
      letter: `Dear Hiring Manager,

I am applying for the ${role} position at ${company} because I know I can make an immediate impact. My work with ${skillStr} has prepared me to take ownership, move fast without breaking things, and raise the bar for the team around me.

I do not wait to be told what to optimise — I identify opportunities, propose solutions, and follow through. That is the standard I hold myself to, and it is what I would bring to your engineering team.

Let us talk about what ${company} is building and how I can help you build it faster and better.

${name}`,
    },
    {
      style: 'Concise & Punchy',
      hook: 'Short, high-impact letter under 150 words.',
      letter: `Dear Hiring Team,

${role} at ${company} — that is the role I want, and here is why I am a strong fit: proven experience with ${skillStr}, a track record of shipping reliable features, and a bias toward clear communication and clean code.

I move quickly, learn fast, and care about the details that separate good products from great ones. I would love 20 minutes to show you how that translates to your team.

Best,
${name}`,
    },
    {
      style: 'Creative Hook',
      hook: 'Memorable opening line that stands out from typical applications.',
      letter: `Dear ${company} Team,

The best ${role} candidates do not just match keywords — they connect the dots between what a company builds and what users actually need. That is the lens I bring to every project, powered by deep experience in ${skillStr}.

If your team is looking for someone who thinks beyond the ticket, asks better questions, and ships work that holds up under scrutiny, we should talk.

I am excited about the possibility of contributing to ${company}'s next phase of growth.

Cheers,
${name}`,
    },
  ]

  return templates
}

export default function CoverLetterModal({ resumeText, jobDesc, targetRole, onClose }) {
  const [loading, setLoading] = useState(false)
  const [ideas, setIdeas] = useState([])
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function generate() {
    setLoading(true)
    setError('')
    setIdeas([])
    setActive(0)

    if (isMock) {
      await new Promise(resolve => setTimeout(resolve, 2000))
      setIdeas(mockIdeas(resumeText, jobDesc, targetRole))
      setLoading(false)
      return
    }

    try {
      const res = await fetch(ANTHROPIC_ENDPOINT, {
        method: 'POST',
        headers: anthropicHeaders(),
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 8192,
          messages: [{ role: 'user', content: buildPrompt(resumeText, jobDesc, targetRole) }],
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error?.message || `API error ${res.status}`)
      }

      const data = await res.json()
      const text = data.content?.[0]?.text?.trim()
      if (!text) throw new Error('Empty response')
      setIdeas(parseIdeas(text))
    } catch (err) {
      setError(err.message || 'Failed to generate. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function copy() {
    const letter = ideas[active]?.letter
    if (!letter) return
    await navigator.clipboard.writeText(letter)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const current = ideas[active]

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box cover-letter-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>Cover Letter Ideas</h2>
            <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
              10 unique styles tailored to your resume{jobDesc ? ' & job description' : ''}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)', cursor: 'pointer' }}>
            <X size={15} />
          </button>
        </div>

        {!ideas.length ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: '1.25rem', lineHeight: 1.7 }}>
              Get 10 different cover letter approaches — classic, achievement-focused, storytelling, concise, and more — so you can pick the angle that fits best.
            </p>
            {error && <p style={{ fontSize: 12, color: 'var(--red)', marginBottom: '1rem' }}>{error}</p>}
            <button onClick={generate} disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
              {loading ? (
                <>
                  <div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Generating 10 ideas...
                </>
              ) : (
                <><Sparkles size={15} /> Generate 10 cover letter ideas</>
              )}
            </button>
          </div>
        ) : (
          <>
            {/* Style tabs */}
            <div className="cover-letter-tabs">
              {ideas.map((idea, i) => (
                <button
                  key={i}
                  onClick={() => { setActive(i); setCopied(false) }}
                  className={`cover-letter-tab${active === i ? ' active' : ''}`}
                >
                  <span className="cover-letter-tab-num">{i + 1}</span>
                  {idea.style}
                </button>
              ))}
            </div>

            {/* Active idea */}
            {current && (
              <>
                <div style={{ marginBottom: 10 }}>
                  <span className="chip chip-purple" style={{ fontSize: 10 }}>{current.style}</span>
                  {current.hook && (
                    <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 8, lineHeight: 1.5, fontStyle: 'italic' }}>
                      {current.hook}
                    </p>
                  )}
                </div>
                <div className="cover-letter-output">{current.letter}</div>
              </>
            )}

            {/* Navigation + actions */}
            <div style={{ display: 'flex', gap: 8, marginTop: '1rem', alignItems: 'center' }}>
              <button
                onClick={() => { setActive(a => Math.max(0, a - 1)); setCopied(false) }}
                disabled={active === 0}
                className="btn btn-ghost"
                style={{ padding: '7px 10px', opacity: active === 0 ? 0.4 : 1 }}
              >
                <ChevronLeft size={14} />
              </button>
              <span style={{ fontSize: 12, color: 'var(--text-3)', flex: 1, textAlign: 'center' }}>
                {active + 1} of {ideas.length}
              </span>
              <button
                onClick={() => { setActive(a => Math.min(ideas.length - 1, a + 1)); setCopied(false) }}
                disabled={active === ideas.length - 1}
                className="btn btn-ghost"
                style={{ padding: '7px 10px', opacity: active === ideas.length - 1 ? 0.4 : 1 }}
              >
                <ChevronRight size={14} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button onClick={copy} className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>
                {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy this letter</>}
              </button>
              <button onClick={generate} disabled={loading} className="btn btn-ghost" style={{ fontSize: 13 }}>
                {loading ? 'Regenerating...' : 'Regenerate all'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
