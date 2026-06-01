import { useState } from 'react'
import { useApp } from '../../AppContext.jsx'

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
    handle: user.handle,
    rating: user.rating,
    rank: user.rank,
    maxRating: user.maxRating,
    totalSolved: subStats?.uniqueSolved,
    accuracy: subStats?.accuracy,
    cleanSolverPct: subStats?.cleanSolverPct,
    avgWABeforeAC: subStats?.avgWABeforeAC,
    totalContests: contestStats?.total,
    avgDelta: contestStats?.avgDelta,
    trend: contestStats?.trend,
    positiveDeltaRate: contestStats?.positiveDeltaRate,
    consistencyStdDev: contestStats?.stdDev,
    currentStreak: streak.current,
    longestStreak: streak.longest,
    weakTags: tagStats.filter(t => t.level === 'Beginner' || t.level === 'Developing').slice(0, 8).map(t => ({ tag: t.tag, solved: t.solved })),
    strongTags: tagStats.filter(t => t.level === 'Expert' || t.level === 'Master').slice(0, 5).map(t => ({ tag: t.tag, solved: t.solved })),
    topTags: tagStats.slice(0, 10).map(t => ({ tag: t.tag, solved: t.solved, level: t.level })),
  }
}

export default function Coach() {
  const { state, addCoachMsg, setCoachLoading } = useApp()
  const [input, setInput] = useState('')
  const { coachMessages, coachLoading, user } = state

  const userCtx = buildContext(state)

  const send = async (text) => {
    if (!text.trim() || coachLoading || !userCtx) return
    const userMsg = { role: 'user', content: text.trim() }
    addCoachMsg(userMsg)
    setInput('')
    setCoachLoading(true)

    const systemPrompt = `You are an elite competitive programming coach specializing in Codeforces. You give specific, actionable, data-driven advice to help users improve their rating. Be direct, honest, and concrete. Avoid generic advice — always tie your recommendations to the user's actual stats. Use bullet points for clarity. Keep responses concise (max 300 words).

User's stats: ${JSON.stringify(userCtx, null, 2)}`

    // Build conversation history for multi-turn context
    const historyParts = coachMessages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }))

    try {
     const apiKey = import.meta.env.VITE_GROQ_API_KEY
if (!apiKey) throw new Error('VITE_GROQ_API_KEY is not set in your .env file.')
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
  },
  body: JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompt },
      ...coachMessages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
      { role: 'user', content: text.trim() }
    ],
    max_tokens: 600,
    temperature: 0.7,
  })
})
const data = await res.json()
const reply = data.choices?.[0]?.message?.content
if (!reply) throw new Error(data.error?.message || 'No response from Groq.')

      addCoachMsg({ role: 'assistant', content: reply })
    } catch (err) {
      addCoachMsg({
        role: 'assistant',
        content: `⚠️ ${err.message}\n\nCheck that VITE_GEMINI_API_KEY is set correctly in your .env file and that the key is valid at aistudio.google.com.`
      })
    }

    setCoachLoading(false)
  }

  if (!user) return <div className="p-6 text-slate-400 font-mono">Load a profile first.</div>

  return (
    <div className="p-6 max-w-3xl flex flex-col h-[calc(100vh-80px)]">
      <h2 className="section-title">🤖 AI Performance Coach</h2>

      <div className="card mb-3 bg-indigo-500/10 border-indigo-500/30">
        <div className="text-xs font-mono text-indigo-300">
          <span className="font-bold">Coach context loaded:</span>{' '}
          {user.handle} · {user.rating} rating · {state.subStats?.uniqueSolved} solved · {state.contestStats?.total} contests · Weak: {state.tagStats.filter(t => t.level === 'Beginner').slice(0, 3).map(t => t.tag).join(', ') || 'none detected'}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {coachMessages.length === 0 && (
          <div className="text-center py-10">
            <div className="text-4xl mb-3">🤖</div>
            <div className="text-slate-300 font-mono text-sm">Your personal CP coach is ready.</div>
            <div className="text-slate-500 font-mono text-xs mt-1">Ask me anything about your performance or how to improve.</div>
          </div>
        )}
        {coachMessages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl px-4 py-3 text-sm font-mono whitespace-pre-wrap leading-relaxed ${
              m.role === 'user'
                ? 'bg-indigo-500/20 text-indigo-100 border border-indigo-500/30'
                : 'bg-slate-800 text-slate-200 border border-slate-700'
            }`}>
              {m.role === 'assistant' && <span className="text-xs text-slate-500 block mb-1">🤖 Coach</span>}
              {m.content}
            </div>
          </div>
        ))}
        {coachLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
              <span className="text-indigo-400 font-mono text-sm animate-pulse">Analyzing your stats…</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested questions — shown only before first message */}
      {coachMessages.length === 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTED.map(q => (
            <button
              key={q}
              onClick={() => send(q)}
              className="text-xs font-mono px-3 py-1.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 hover:border-indigo-500/50 hover:text-indigo-300 transition-all"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="Ask your coach…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(input)}
          disabled={coachLoading}
        />
        <button
          onClick={() => send(input)}
          disabled={coachLoading || !input.trim()}
          className="btn-primary px-5"
        >
          {coachLoading ? '…' : '→'}
        </button>
      </div>
      <div className="text-xs text-slate-600 font-mono mt-2 text-center">
        Requires VITE_GROQ_API_KEY in .env · llama-3.3-70b
      </div>
    </div>
  )
}