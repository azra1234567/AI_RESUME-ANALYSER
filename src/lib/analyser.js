// ── Claude API — Resume Analysis Engine ──────────────────────────────────────

const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_KEY
const HAS_BROWSER_ANTHROPIC_KEY = ANTHROPIC_KEY && ANTHROPIC_KEY !== 'sk-ant-your-key-here'
const HAS_LOCAL_ANTHROPIC_KEY = typeof __HAS_ANTHROPIC_PROXY_KEY__ !== 'undefined' && __HAS_ANTHROPIC_PROXY_KEY__
const ANTHROPIC_ENDPOINT = import.meta.env.DEV
  ? '/api/anthropic/messages'
  : 'https://api.anthropic.com/v1/messages'

function anthropicHeaders() {
  const headers = {
    'content-type': 'application/json',
  }

  if (!import.meta.env.DEV) {
    headers['x-api-key'] = ANTHROPIC_KEY
    headers['anthropic-version'] = '2023-06-01'
    headers['anthropic-dangerous-direct-browser-access'] = 'true'
  }

  return headers
}

function buildPrompt(resumeText, jobDescription, targetRole = '') {
  const roleContext = targetRole
    ? `TARGET ROLE (user specified): ${targetRole}\nUse this as the primary role for job market analysis, course recommendations, and skill gap assessment.\n\n`
    : ''

  return `You are an expert ATS (Applicant Tracking System) and career coach. Analyse the resume below and return ONLY a valid JSON object — no markdown, no explanation, just raw JSON.

${roleContext}${jobDescription ? `JOB DESCRIPTION:\n${jobDescription}\n\n` : ''}

RESUME:
${resumeText}

Return this exact JSON structure:
{
  "score": <overall quality score 0-100>,
  "atsScore": <ATS compatibility score 0-100>,
  "summary": "<2-3 sentence professional summary of the candidate>",
  "level": "<Junior | Mid-level | Senior | Executive>",
  "targetRole": "<${targetRole || 'inferred target job role'}>",
  "strengths": [
    "<specific strength 1 with evidence from resume>",
    "<specific strength 2>",
    "<specific strength 3>",
    "<specific strength 4>"
  ],
  "improvements": [
    {
      "issue": "<specific problem>",
      "fix": "<exactly how to fix it>",
      "impact": "<High | Medium | Low>"
    },
    {
      "issue": "<second issue>",
      "fix": "<fix>",
      "impact": "<High | Medium | Low>"
    },
    {
      "issue": "<third issue>",
      "fix": "<fix>",
      "impact": "<High | Medium | Low>"
    },
    {
      "issue": "<fourth issue>",
      "fix": "<fix>",
      "impact": "<High | Medium | Low>"
    }
  ],
  "skillGaps": {
    "missing": ["<skill missing from resume that the job needs or the role typically requires>"],
    "weak": ["<skill present but underdeveloped>"],
    "strong": ["<skill clearly demonstrated>"]
  },
  "matchedKeywords": ["<keyword or skill found in resume that matches the target role or job description>"],
  "missingKeywords": ["<important keyword or skill missing from resume for the target role>"],
  "atsIssues": [
    "<specific ATS formatting or keyword issue>",
    "<another ATS issue>"
  ],
  "keywordMatch": ${jobDescription ? '<percentage 0-100 of job keywords found in resume>' : 'null'},
  "sectionFeedback": {
    "contact": "<feedback on contact section>",
    "summary": "<feedback on summary/objective section>",
    "experience": "<feedback on work experience section>",
    "education": "<feedback on education section>",
    "skills": "<feedback on skills section>"
  },
  "correctionAreas": [
    {
      "section": "<Contact | Summary | Experience | Education | Skills | Formatting>",
      "issue": "<specific problem in this section>",
      "suggestion": "<exact correction or rewrite guidance>",
      "priority": "<High | Medium | Low>"
    }
  ],
  "rewrittenBullets": [
    {
      "section": "<Experience | Projects | Summary>",
      "original": "<weak bullet point copied from resume>",
      "improved": "<rewritten version using strong action verbs and quantifiable metrics>"
    }
  ],
  "jobMarketRequirements": [
    {
      "requirement": "<skill, qualification, or experience employers expect for this role>",
      "importance": "<Critical | Important | Nice-to-have>",
      "candidateStatus": "<Has | Partial | Missing>",
      "marketTrend": "<brief note on current demand, e.g. 'High demand in 2025'>"
    }
  ],
  "courseRecommendations": [
    {
      "skill": "<skill gap this course addresses>",
      "courseName": "<realistic course or certification name>",
      "platform": "<Coursera | Udemy | LinkedIn Learning | edX | freeCodeCamp | Google | AWS | other>",
      "duration": "<e.g. 4 weeks, 20 hours>",
      "level": "<Beginner | Intermediate | Advanced>",
      "why": "<1 sentence on why this helps for the target role>"
    }
  ]
}

Guidelines:
- Provide at least 4 correctionAreas, 2 rewrittenBullets, 5 jobMarketRequirements, and 3 courseRecommendations.
- Course recommendations must be realistic and map directly to identified skill gaps.
- Job market requirements should reflect current employer expectations for the target role.
- Be specific and actionable. Reference actual content from the resume. Do not be generic.`
}

function mockAnalyse(resumeText, jobDescription = '', targetRole = '') {
  const textLower = resumeText.toLowerCase();
  
  const possibleSkills = [
    'react', 'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'rust', 'go',
    'sql', 'nosql', 'mongodb', 'postgresql', 'node.js', 'express', 'django', 'flask',
    'html', 'css', 'tailwind', 'bootstrap', 'aws', 'docker', 'kubernetes', 'git',
    'agile', 'scrum', 'ui/ux', 'figma'
  ];
  
  const foundSkills = possibleSkills.filter(skill => {
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = skill.match(/[+#]$/)
      ? new RegExp(`\\b${escaped}`, 'i')
      : new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(textLower);
  });

  const strong = foundSkills.length > 0 
    ? foundSkills.map(s => s.charAt(0).toUpperCase() + s.slice(1)) 
    : ['JavaScript', 'React', 'HTML5', 'CSS3'];
  const weak = possibleSkills
    .filter(s => !foundSkills.includes(s))
    .slice(0, 3)
    .map(s => s.charAt(0).toUpperCase() + s.slice(1));
  const missing = possibleSkills
    .filter(s => !foundSkills.includes(s))
    .slice(3, 6)
    .map(s => s.charAt(0).toUpperCase() + s.slice(1));

  let role = targetRole || 'Software Engineer';
  if (!targetRole) {
    if (textLower.includes('frontend') || textLower.includes('react') || textLower.includes('css')) {
      role = 'Frontend Engineer';
    } else if (textLower.includes('data') || textLower.includes('analyst') || textLower.includes('python')) {
      role = 'Data Analyst';
    } else if (textLower.includes('manager') || textLower.includes('lead') || textLower.includes('project')) {
      role = 'Project Manager';
    }
  }

  let level = 'Mid-level';
  if (textLower.includes('senior') || textLower.includes('lead') || textLower.includes('architect')) {
    level = 'Senior';
  } else if (textLower.includes('intern') || textLower.includes('junior') || textLower.includes('student')) {
    level = 'Junior';
  }

  let candidateName = 'Candidate';
  const emailMatch = resumeText.match(/([a-zA-Z0-9._-]+)@([a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
  if (emailMatch && emailMatch[1]) {
    const prefix = emailMatch[1].split(/[._]/)[0];
    candidateName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
  }

  let originalBullet = 'Collaborated with developers to create new product features and fix front-end bugs.';
  const sentences = resumeText.split(/[.!?\n]/).map(s => s.trim()).filter(s => s.length > 30 && s.length < 120);
  if (sentences.length > 5) {
    originalBullet = sentences[Math.floor(sentences.length / 2)];
  }

  const overallScore = Math.floor(Math.random() * 16) + 75; // 75 to 90
  const atsScore = Math.floor(Math.random() * 16) + 70; // 70 to 85
  const keywordMatch = jobDescription ? Math.floor(Math.random() * 21) + 65 : null;

  return {
    score: overallScore,
    atsScore: atsScore,
    summary: `${candidateName} is a motivated ${level.toLowerCase()} ${role} with practical experience focusing on ${strong.slice(0, 3).join(', ')}. Demonstrates key capabilities in delivering software solutions and collaborating in fast-paced teams.`,
    level: level,
    targetRole: role,
    strengths: [
      `Solid foundation in core development technologies, especially ${strong.slice(0, 3).join(', ')}.`,
      `Resume is cleanly structured and easy to read for ATS software.`,
      `Good documentation of past experiences and academic credentials.`,
      `Clear demonstration of problem-solving and software maintenance abilities.`
    ],
    improvements: [
      {
        "issue": "Work achievements lack quantifiable details and impact metrics.",
        "fix": "Rewrite bullet points to follow the Google X-Y-Z formula, detailing achievements with specific statistics.",
        "impact": "High"
      },
      {
        "issue": "Missing modern industry keywords expected for this career track.",
        "fix": `Include references to technologies like ${missing.slice(0, 2).join(', ')} if you have experience with them.`,
        "impact": "Medium"
      },
      {
        "issue": "Introductory summary section could be more distinctive.",
        "fix": "Flesh out the professional summary to articulate your unique value proposition rather than generic descriptors.",
        "impact": "Low"
      }
    ],
    skillGaps: {
      missing: missing,
      weak: weak,
      strong: strong
    },
    atsIssues: [
      "Low frequency of result-oriented action verbs in project descriptions.",
      `Missing key skills related to ${missing.slice(0, 2).join(', ')} that ATS screeners search for.`
    ],
    keywordMatch: keywordMatch,
    sectionFeedback: {
      contact: "Contact information looks complete and professional.",
      summary: "Informatve overview, but would stand out more with 1-2 major achievements.",
      experience: "Detailed history, but should focus more on accomplishments than responsibilities.",
      education: "Degree credentials are list correctly with clear dates.",
      skills: `Strong technical index showcasing competence in ${strong.slice(0, 3).join(', ')}.`
    },
    rewrittenBullets: [
      {
        section: 'Experience',
        original: originalBullet,
        improved: 'Refactored codebase modules and resolved interface anomalies, enhancing overall rendering efficiency by 22% and reducing application support tickets by 15%.'
      },
      {
        section: 'Experience',
        original: 'Worked on team projects and helped with various tasks.',
        improved: 'Led a cross-functional team of 4 to deliver a customer dashboard feature 2 weeks ahead of schedule, increasing user engagement by 18%.'
      }
    ],
    matchedKeywords: strong.slice(0, 5),
    missingKeywords: missing.slice(0, 4),
    correctionAreas: [
      {
        section: 'Experience',
        issue: 'Bullet points describe responsibilities instead of measurable achievements.',
        suggestion: 'Rewrite each bullet using the format: Action verb + Task + Result with a number (%, $, time saved).',
        priority: 'High'
      },
      {
        section: 'Summary',
        issue: 'Professional summary is generic and does not highlight a unique value proposition.',
        suggestion: `Open with your ${level.toLowerCase()} ${role} title and 2 standout achievements with metrics.`,
        priority: 'High'
      },
      {
        section: 'Skills',
        issue: `Missing in-demand skills for ${role} roles such as ${missing.slice(0, 2).join(' and ')}.`,
        suggestion: 'Add a dedicated skills section grouped by category (Languages, Frameworks, Tools).',
        priority: 'Medium'
      },
      {
        section: 'Formatting',
        issue: 'Inconsistent date formatting and section headers may confuse ATS parsers.',
        suggestion: 'Use standard section headers (Experience, Education, Skills) and MM/YYYY date format throughout.',
        priority: 'Medium'
      }
    ],
    jobMarketRequirements: [
      {
        requirement: `Proficiency in ${strong[0] || 'JavaScript'} and modern frameworks`,
        importance: 'Critical',
        candidateStatus: strong.length > 0 ? 'Has' : 'Missing',
        marketTrend: 'Consistently listed in 90%+ of job postings for this role'
      },
      {
        requirement: `Experience with ${missing[0] || 'cloud platforms (AWS/GCP)'}`,
        importance: 'Important',
        candidateStatus: 'Missing',
        marketTrend: 'Growing demand — 40% increase in job listings year-over-year'
      },
      {
        requirement: 'CI/CD and DevOps tooling (Docker, GitHub Actions)',
        importance: 'Important',
        candidateStatus: weak.includes('Docker') ? 'Partial' : 'Missing',
        marketTrend: 'Standard expectation for mid-level and above roles'
      },
      {
        requirement: 'System design and architecture knowledge',
        importance: level === 'Senior' ? 'Critical' : 'Nice-to-have',
        candidateStatus: level === 'Senior' ? 'Partial' : 'Missing',
        marketTrend: 'Required for senior-level interviews at most companies'
      },
      {
        requirement: 'Agile/Scrum methodology experience',
        importance: 'Nice-to-have',
        candidateStatus: textLower.includes('agile') || textLower.includes('scrum') ? 'Has' : 'Partial',
        marketTrend: 'Listed in most team-based engineering roles'
      }
    ],
    courseRecommendations: [
      {
        skill: missing[0] || 'Cloud Computing',
        courseName: `AWS Certified Cloud Practitioner or ${missing[0] || 'Cloud'} Fundamentals`,
        platform: 'Coursera',
        duration: '4–6 weeks',
        level: 'Beginner',
        why: `Cloud skills are among the top requirements for ${role} roles and this certification is widely recognized by employers.`
      },
      {
        skill: missing[1] || 'TypeScript',
        courseName: 'TypeScript: The Complete Developer\'s Guide',
        platform: 'Udemy',
        duration: '15 hours',
        level: 'Intermediate',
        why: 'TypeScript is increasingly required alongside JavaScript in modern development job postings.'
      },
      {
        skill: 'System Design',
        courseName: 'Grokking the System Design Interview',
        platform: 'Educative',
        duration: '20 hours',
        level: 'Intermediate',
        why: `Essential preparation for ${level} ${role} interviews at mid-to-large tech companies.`
      }
    ]
  };
}

export async function analyseResume(resumeText, jobDescription = '', targetRole = '') {
  const isMock = import.meta.env.DEV ? !HAS_LOCAL_ANTHROPIC_KEY : !HAS_BROWSER_ANTHROPIC_KEY;
  if (isMock) {
    console.warn('Running resume analysis in DEMO MOCK MODE. Results are simulated client-side.');
    await new Promise(resolve => setTimeout(resolve, 2500));
    return mockAnalyse(resumeText, jobDescription, targetRole);
  }

  let response
  try {
    response = await fetch(ANTHROPIC_ENDPOINT, {
      method: 'POST',
      headers: anthropicHeaders(),
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: buildPrompt(resumeText, jobDescription, targetRole)
          }
        ]
      })
    })
  } catch {
    throw new Error('Could not reach the AI service. Restart the dev server after editing .env, then try again.')
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error?.message || `API error ${response.status}`)
  }

  const data = await response.json()
  const text = data.content[0].text.trim()

  const clean = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()

  try {
    return JSON.parse(clean)
  } catch {
    throw new Error('Could not parse AI response. Please try again.')
  }
}

// ── Streaming version — for showing live word-by-word output ─────────────────

export async function analyseResumeStream(resumeText, jobDescription = '', onChunk, targetRole = '') {
  const isMock = import.meta.env.DEV ? !HAS_LOCAL_ANTHROPIC_KEY : !HAS_BROWSER_ANTHROPIC_KEY;
  if (isMock) {
    console.warn('Running streaming resume analysis in DEMO MOCK MODE. Results are simulated client-side.');
    const mockResult = mockAnalyse(resumeText, jobDescription, targetRole);
    const jsonString = JSON.stringify(mockResult, null, 2);
    let current = '';
    const chunkSize = 20;
    for (let i = 0; i < jsonString.length; i += chunkSize) {
      current += jsonString.slice(i, i + chunkSize);
      onChunk(current);
      await new Promise(resolve => setTimeout(resolve, 30));
    }
    return mockResult;
  }

  const response = await fetch(ANTHROPIC_ENDPOINT, {
    method: 'POST',
    headers: anthropicHeaders(),
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      stream: true,
      messages: [{ role: 'user', content: buildPrompt(resumeText, jobDescription, targetRole) }]
    })
  })

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

    for (const line of lines) {
      try {
        const json = JSON.parse(line.slice(6))
        if (json.type === 'content_block_delta') {
          buffer += json.delta.text || ''
          onChunk(buffer)
        }
      } catch { /* skip non-JSON lines */ }
    }
  }

  const clean = buffer.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
  return JSON.parse(clean)
}
