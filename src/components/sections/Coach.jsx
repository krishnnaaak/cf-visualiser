import { useState } from 'react'
import { useApp } from '../../AppContext.jsx'
import { getRankColor } from '../../lib/analytics.js'

const SUGGESTED = [
  "Why am I stuck at my current rating?",
  "What should I practice this week?",
  "What are my biggest weaknesses?",
  "Generate a 4-week improvement plan",
  "How do I break into the next rank?",
]

function buildContext(state) {
  const { user, contestStats, subStats, tagStats, streak } = state
  if (!user) return null
  return {
    handle: user.handle, rating: user.rating, rank: user.rank, maxRating: user.maxRating,
    totalSolved: subStats?.uniqueSolved, accuracy: subStats?.accuracy,
    cleanSolverPct: subStats?.cleanSolverPct, avgWABeforeAC: subStats?.avgWABeforeAC,
    totalContests: contestStats?.total, avgDelta: contestStats?.avgDelta,
    trend: contestStats?.trend, positiveDeltaRate: contestStats?.positiveDeltaRate,
    consistencyStdDev: contestStats?.stdDev, currentStreak: streak.current, longestStreak: streak.longest,
    weakTags: tagStats.filter(t => t.level === 'Beginner' || t.level === 'Developing').slice(0, 8).map(t => ({ tag: t.tag, solved: t.solved })),
    strongTags: tagStats.filter(t => t.level === 'Expert' || t.level === 'Master').slice(0, 5).map(t => ({ tag: t.tag, solved: t.solved })),
    topTags: tagStats.slice(0, 10).map(t => ({ tag: t.tag, solved: t.solved, level: t.level })),
  }
}

export default function Coach() {
  const { state, addCoachMsg, setCoachLoading } = useApp()
  const [input, setInput] = useState('')
  const { coachMessages, coachLoading, user, theme } = state
  const isDark = theme === 'dark'

  const dim   = isDark ? 'var(--d-dim)'    : 'var(--l-dim)'
  const muted = isDark ? 'var(--d-muted)'  : 'var(--l-muted)'
  const card  = isDark ? 'var(--d-card)'   : '#fff'
  const border= isDark ? 'var(--d-border)' : 'var(--l-border)'
  const surf  = isDark ? 'var(--d-surface)': '#f8f9fc'

  const userCtx = buildContext(state)

  const send = async (text) => {
    if (!text.trim() || coachLoading || !userCtx) return
    addCoachMsg({ role: 'user', content: text.trim() })
    setInput('')
    setCoachLoading(true)

    const systemPrompt = `You are an elite competitive programming coach specializing in Codeforces. Give specific, actionable, data-driven advice. Be direct and concrete — always reference the user's actual stats. Keep responses under 280 words. Use short paragraphs, not bullet walls.\n\nUser stats: ${JSON.stringify(userCtx, null, 2)}`
    const messages = [
      ...coachMessages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
      { role: 'user', content: text.trim() }
    ]

    try {
      const apiKey = import.meta.env.VITE_GROQ_API_KEY
      if (!apiKey) throw new Error('VITE_GROQ_API_KEY not set in .env')

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: systemPrompt }, ...messages], max_tokens: 600, temperature: 0.7 })
      })
      const data = await res.json()
      const reply = data.choices?.[0]?.message?.content
      if (!reply) throw new Error(data.error?.message || 'No response from Groq')
      addCoachMsg({ role: 'assistant', content: reply })
    } catch (err) {
      addCoachMsg({ role: 'assistant', content: `⚠ ${err.message}` })
    }
    setCoachLoading(false)
  }

  if (!user) return <div className="p-6 text-sm font-mono" style={{ color: dim }}>Load a profile first.</div>

  return (
    <div className="flex h-full" style={{ overflow: 'hidden' }}>

      {/* ── Main chat area ── */}
      <div className="flex flex-col flex-1" style={{ minWidth: 0 }}>

        {/* Context bar */}
        <div className="px-5 py-2.5 border-b text-xs font-mono flex items-center gap-2 flex-shrink-0"
          style={{ borderColor: border, background: surf, color: muted }}>
          <span className="font-bold" style={{ color: 'var(--accent)' }}>Context:</span>
          {user.handle} · {user.rating} rating · {state.subStats?.uniqueSolved} solved · {state.contestStats?.total} contests
          {state.tagStats.filter(t => t.level === 'Beginner').slice(0, 3).map(t => t.tag).join(', ') && (
            <span> · weak: {state.tagStats.filter(t => t.level === 'Beginner').slice(0, 3).map(t => t.tag).join(', ')}</span>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {coachMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center">
              <div className="text-3xl mb-3">◈</div>
              <div className="font-mono font-semibold mb-1" style={{ color: 'var(--d-text)' }}>Coach is ready</div>
              <div className="text-xs font-mono" style={{ color: dim }}>Ask anything about your performance</div>
            </div>
          )}

          {coachMessages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className="rounded-xl px-4 py-3 text-sm font-mono leading-relaxed whitespace-pre-wrap"
                style={{
                  maxWidth: '82%',
                  background: m.role === 'user' ? 'var(--accent-dim)' : card,
                  border: `1px solid ${m.role === 'user' ? 'rgba(249,115,22,0.3)' : border}`,
                  color: m.role === 'user' ? 'var(--accent)' : isDark ? 'var(--d-text)' : 'var(--l-text)',
                }}>
                {m.role === 'assistant' && (
                  <div className="text-xs mb-1.5 font-semibold" style={{ color: 'var(--accent)' }}>Coach</div>
                )}
                {m.content}
              </div>
            </div>
          ))}

          {coachLoading && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-3 border text-sm font-mono"
                style={{ background: card, borderColor: border, color: 'var(--accent)', animation: 'shimmer 1.5s ease-in-out infinite' }}>
                Analyzing…
              </div>
            </div>
          )}
        </div>

        {/* Suggested chips — only when empty */}
        {coachMessages.length === 0 && (
          <div className="px-5 pb-3 flex flex-wrap gap-2">
            {SUGGESTED.map(q => (
              <button key={q} onClick={() => send(q)}
                className="text-xs font-mono px-3 py-1.5 rounded-lg border transition-all"
                style={{ color: muted, borderColor: isDark ? 'var(--d-border2)' : 'var(--l-border)', background: 'transparent' }}
                onMouseEnter={e => { e.target.style.color = 'var(--accent)'; e.target.style.borderColor = 'rgba(249,115,22,0.4)' }}
                onMouseLeave={e => { e.target.style.color = muted; e.target.style.borderColor = isDark ? 'var(--d-border2)' : 'var(--l-border)' }}>
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="px-5 py-3 border-t flex gap-2 flex-shrink-0" style={{ borderColor: border }}>
          <input className="input flex-1 text-sm"
            placeholder="Ask your coach…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(input)}
            disabled={coachLoading} />
          <button onClick={() => send(input)} disabled={coachLoading || !input.trim()} className="btn-primary px-5">
            {coachLoading ? '…' : '→'}
          </button>
        </div>
        <div className="text-center text-xs font-mono pb-2" style={{ color: dim }}>
          llama-3.3-70b via Groq · requires VITE_GROQ_API_KEY
        </div>
      </div>

      {/* ── Right panel — stats sidebar ── */}
      <div className="w-72 flex-shrink-0 border-l overflow-y-auto p-4 space-y-4"
        style={{ borderColor: border, background: surf }}>

        <div>
          <div className="section-title mb-3">Profile</div>
          {[
            ['Rating', user.rating, getRankColor(user.rating)],
            ['Rank', user.rank, 'var(--accent)'],
            ['Solved', state.subStats?.uniqueSolved ?? '—', null],
            ['Accuracy', `${state.subStats?.accuracy ?? 0}%`, '#22c55e'],
            ['Contests', state.contestStats?.total ?? '—', null],
            ['Avg delta', state.contestStats?.avgDelta != null ? (state.contestStats.avgDelta > 0 ? '+' : '') + state.contestStats.avgDelta : '—', state.contestStats?.avgDelta >= 0 ? '#22c55e' : '#ef4444'],
            ['Trend', state.contestStats?.trend ?? '—', null],
            ['Streak', `${state.streak?.current ?? 0}d`, 'var(--accent)'],
          ].map(([label, val, color]) => (
            <div key={label} className="flex justify-between items-center py-1.5 border-b text-xs font-mono"
              style={{ borderColor: isDark ? 'var(--d-border)' : 'var(--l-border)' }}>
              <span style={{ color: dim }}>{label}</span>
              <span className="font-semibold" style={{ color: color ?? (isDark ? 'var(--d-text)' : 'var(--l-text)') }}>{val}</span>
            </div>
          ))}
        </div>

        {state.tagStats?.length > 0 && (
          <div>
            <div className="section-title mb-3">Weak Tags</div>
            {state.tagStats.filter(t => t.level === 'Beginner' || t.level === 'Developing').slice(0, 6).map(t => (
              <div key={t.tag} className="text-xs font-mono py-1.5 border-b flex justify-between"
                style={{ borderColor: isDark ? 'var(--d-border)' : 'var(--l-border)', color: dim }}>
                <span>{t.tag}</span>
                <span style={{ color: '#ef4444' }}>{t.solved} solved</span>
              </div>
            ))}
            {state.tagStats.filter(t => t.level === 'Beginner' || t.level === 'Developing').length === 0 && (
              <div className="text-xs font-mono" style={{ color: dim }}>No major weak areas!</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}