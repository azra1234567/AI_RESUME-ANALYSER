# ResumeAI — Enhanced Version

## 🆕 10 New Features Added

| # | Feature | Where |
|---|---------|-------|
| 1 | **Dark / Light mode toggle** | Navbar ☀️/🌙 button; persists via localStorage |
| 2 | **Score trend sparkline** | Dashboard — shows score history chart |
| 3 | **Export report as PDF** | Result page → "Export PDF" button (uses browser print) |
| 4 | **Keyword highlighter** | Result page — matched/missing keywords highlighted |
| 5 | **Cover letter generator** | Result page → "Cover letter" — AI drafts from your resume |
| 6 | **Resume comparison** | Dashboard → "Compare" — side-by-side last 2 analyses |
| 7 | **Resume tips carousel** | Analyse page — rotating tips auto-cycle every 6s |
| 8 | **Radar chart score breakdown** | Result page — 6-axis visual (ATS, Skills, Format…) |
| 9 | **Share result link** | Result page → "Share" copies URL to clipboard |
| 10 | **Confetti on high ATS score** | Result page — fires when ATS ≥ 80 🎉 |

## 🎨 UI/UX Changes

- **New font**: Syne (display) replaces Space Grotesk — bolder, more distinctive
- **Light/Dark theming**: Full CSS variable system for both modes
- **Redesigned cards**: Subtle glow hover, smoother shadows
- **Improved buttons**: `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger` utility classes
- **Password show/hide toggle** on AuthPage
- **Collapsible sections** in ResultCard (Strengths / Improvements / Skill Gaps)
- **Score rings**: animated with coloured drop-shadow glow
- **Hero gradient**: purple → cyan instead of purple → indigo
- **Loading bar**: active segment glows
- **Navbar**: sticky with backdrop blur, active page highlight

## 📁 Files Changed / Added

### Changed
- `src/index.css` — full redesign + light theme + new utilities
- `src/App.jsx` — minor cleanup
- `src/main.jsx` — adds ThemeProvider
- `src/components/Navbar.jsx` — theme toggle, improved layout
- `src/components/ResultCard.jsx` — features 3,4,5,8,9,10
- `src/pages/LandingPage.jsx` — redesigned hero, how-it-works steps
- `src/pages/AuthPage.jsx` — password toggle, improved styling
- `src/pages/Dashboard.jsx` — sparkline, compare button
- `src/pages/AnalysePage.jsx` — tips carousel, saves resumeText
- `src/pages/ResultPage.jsx` — minor cleanup

### Added
- `src/hooks/useTheme.jsx` — dark/light context
- `src/components/Confetti.jsx` — feature 10
- `src/components/RadarChart.jsx` — feature 8
- `src/components/SparkLine.jsx` — feature 2
- `src/components/CoverLetterModal.jsx` — feature 5
- `src/components/CompareModal.jsx` — feature 6
- `src/components/TipsCarousel.jsx` — feature 7

### Kept as-is (bring from your project)
- `src/hooks/useAuth.jsx`
- `src/lib/supabase.js`
- `src/lib/analyser.js`
- `src/lib/pdfParser.js`
- `vite.config.js`, `package.json`, `public/`

## 🚀 Setup

```bash
# Drop these files into your existing project, then:
npm install
npm run dev
```

No new npm packages needed — all features use built-in browser APIs and SVG.
