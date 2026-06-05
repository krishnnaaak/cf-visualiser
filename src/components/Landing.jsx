import { useState } from 'react'
import { useApp } from '../AppContext.jsx'

const FEATURES = [
  { icon: '▸', label: 'Rating history & prediction', desc: 'Contest timeline, rank bands, trend line + what-if calculator' },
  { icon: '▸', label: 'Skill analysis', desc: 'Radar chart, per-tag mastery levels, weak area detection' },
  { icon: '▸', label: 'Practice queue', desc: 'Problems scored by weak tags + growth zone difficulty' },
  { icon: '▸', label: 'Contest analytics', desc: 'Delta trends, consistency score, win/loss streaks' },
  { icon: '▸', label: 'AI coach', desc: 'Ask about your stats — personalized, data-driven feedback' },
  { icon: '▸', label: 'Peer comparison', desc: 'Overlay rating graphs, side-by-side stats across handles' },
  { icon: '▸', label: 'Activity heatmap', desc: 'GitHub-style calendar, streak tracking, best periods' },
  { icon: '▸', label: 'Goals & roadmap', desc: 'Target rank, skills checklist, 4-week sprint plan' },
]

const DEMOS = ['tourist', 'Um_nik', 'Benq']

export default function Landing() {
  const { state, loadProfile } = useApp()
  const [handle, setHandle] = useState('')

  const go = (e) => { e.preventDefault(); if (handle.trim()) loadProfile(handle.trim()) }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--d-bg)' }}>

      {/* Top nav strip */}
      <div className="flex items-center justify-between px-8 py-4 border-b" style={{ borderColor: 'var(--d-border)' }}>
        <div className="flex items-center gap-2.5">
          {/* Logo mark — geometric CF-orange hexagon */}
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="var(--accent)" opacity="0.18"/>
            <polygon points="14,5 22,9.5 22,18.5 14,23 6,18.5 6,9.5" fill="none" stroke="var(--accent)" strokeWidth="1.5"/>
            <text x="14" y="18" textAnchor="middle" fontSize="9" fontWeight="800" fontFamily="monospace" fill="var(--accent)">CF</text>
          </svg>
          <span className="font-bold text-sm font-mono" style={{ color: 'var(--d-text)' }}>CF Visualizer</span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono" style={{ color: 'var(--d-dim)' }}>
          <a href="https://codeforces.com/api/help" target="_blank" rel="noreferrer"
            className="hover:text-orange-400 transition-colors">API docs</a>
          <a href="https://github.com" target="_blank" rel="noreferrer"
            className="hover:text-orange-400 transition-colors">GitHub</a>
        </div>
      </div>

      {/* Hero */}
      <div className="flex-1 flex flex-col lg:flex-row">

        {/* Left — hero content */}
        <div className="flex-1 flex flex-col justify-center px-8 py-16 lg:px-16 lg:py-20" style={{ maxWidth: 580 }}>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 mb-6 w-fit">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
            <span className="text-xs font-mono" style={{ color: 'var(--accent)' }}>Codeforces Analytics Platform</span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight" style={{ color: 'var(--d-text)' }}>
            Understand your<br />
            <span style={{ color: 'var(--accent)' }}>competitive</span> profile
          </h1>

          <p className="text-sm leading-relaxed mb-8" style={{ color: 'var(--d-muted)', maxWidth: 420 }}>
            Deep analytics, AI coaching, and smart recommendations built on the public Codeforces API.
            Track patterns, find weak spots, and plan your path to the next rank.
          </p>

          {/* Search */}
          <form onSubmit={go} className="flex gap-2 mb-4" style={{ maxWidth: 420 }}>
            <input
              className="input flex-1"
              placeholder="Enter Codeforces handle…"
              value={handle}
              onChange={e => setHandle(e.target.value)}
              disabled={state.loading}
              autoFocus
              style={{ height: 42 }}
            />
            <button type="submit" className="btn-primary flex-shrink-0" style={{ height: 42, padding: '0 20px' }}
              disabled={!handle.trim() || state.loading}>
              {state.loading ? '…' : 'Analyze →'}
            </button>
          </form>

          {/* Error */}
          {state.error && (
            <div className="text-xs font-mono mb-4 px-3 py-2 rounded-lg border"
              style={{ color: '#ef4444', background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.2)' }}>
              {state.error}
            </div>
          )}

          {/* Loading */}
          {state.loading && (
            <div className="text-xs font-mono mb-4 px-3 py-2 rounded-lg"
              style={{ color: 'var(--accent)', background: 'var(--accent-dim)', animation: 'shimmer 1.6s ease-in-out infinite' }}>
              {state.loadingStep}
            </div>
          )}

          {/* Demo handles */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono" style={{ color: 'var(--d-dim)' }}>Try:</span>
            {DEMOS.map(h => (
              <button key={h} type="button" onClick={() => loadProfile(h)}
                className="text-xs font-mono px-3 py-1 rounded-md border transition-all"
                style={{ color: 'var(--d-muted)', borderColor: 'var(--d-border2)', background: 'transparent' }}
                onMouseEnter={e => { e.target.style.color = 'var(--accent)'; e.target.style.borderColor = 'var(--accent)' }}
                onMouseLeave={e => { e.target.style.color = 'var(--d-muted)'; e.target.style.borderColor = 'var(--d-border2)' }}>
                {h}
              </button>
            ))}
          </div>
        </div>

        {/* Right — feature list panel */}
        <div className="flex-1 lg:border-l flex flex-col justify-center px-8 py-12 lg:px-12"
          style={{ borderColor: 'var(--d-border)', background: 'var(--d-surface)' }}>

          <div className="text-xs font-mono uppercase tracking-widest mb-6" style={{ color: 'var(--d-dim)' }}>
            What's inside
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" style={{ maxWidth: 560 }}>
            {FEATURES.map(f => (
              <div key={f.label} className="rounded-xl p-4 border transition-all"
                style={{ background: 'var(--d-card)', borderColor: 'var(--d-border)' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(249,115,22,0.35)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--d-border)'}>
                <div className="text-xs font-bold font-mono mb-1" style={{ color: 'var(--d-text)' }}>{f.label}</div>
                <div className="text-xs leading-relaxed" style={{ color: 'var(--d-dim)' }}>{f.desc}</div>
              </div>
            ))}
          </div>

          <p className="text-xs font-mono mt-6" style={{ color: 'var(--d-dim)' }}>
            Public Codeforces API · Data cached 1hr · No login required
          </p>
        </div>
      </div>
    </div>
  )
}