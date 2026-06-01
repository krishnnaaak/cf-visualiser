import { useState } from 'react'
import { useApp } from '../../AppContext.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'
import { getRankColor, computeTagStats } from '../../lib/analytics.js'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e']

export default function Compare() {
  const { state, addCompare, removeCompare } = useApp()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { user, ratingHistory, tagStats, compareUsers } = state

  const allHandles = [user?.handle, ...Object.keys(compareUsers)].filter(Boolean)
  const allEntries = [
    user ? { handle: user.handle, user, history: ratingHistory, tagStats } : null,
    ...Object.entries(compareUsers).map(([handle, d]) => ({ handle, user: d.user, history: d.history, tagStats: computeTagStats([]) }))
  ].filter(Boolean)

  const add = async () => {
    if (!input.trim() || loading) return
    setLoading(true)
    await addCompare(input.trim())
    setInput('')
    setLoading(false)
  }

  // Build overlaid chart data
  const maxLen = Math.max(...allEntries.map(e => e.history.length))
  const chartData = Array.from({ length: maxLen }, (_, i) => {
    const point = { i }
    allEntries.forEach(e => {
      if (e.history[i]) point[e.handle] = e.history[i].newRating
    })
    return point
  })

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <h2 className="section-title">⚖️ Peer Comparison</h2>

      {/* Add handle */}
      <div className="card">
        <div className="section-title text-base">Add Users to Compare</div>
        <div className="flex gap-2">
          <input className="input flex-1" placeholder="Enter a Codeforces handle…"
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && add()} />
          <button onClick={add} disabled={loading || !input.trim() || allHandles.length >= 4} className="btn-primary">
            {loading ? '…' : '+ Add'}
          </button>
        </div>
        {/* Active handles */}
        <div className="flex flex-wrap gap-2 mt-3">
          {allEntries.map((e, i) => (
            <div key={e.handle} className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono"
              style={{ borderColor: COLORS[i] + '80', background: COLORS[i] + '20', color: COLORS[i] }}>
              <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
              {e.handle}
              {e.handle !== user?.handle && (
                <button onClick={() => removeCompare(e.handle)} className="hover:opacity-70">✕</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {allEntries.length < 2 && (
        <div className="card text-center py-8 text-slate-400 font-mono text-sm">Add a handle above to start comparing.</div>
      )}

      {allEntries.length >= 2 && (
        <>
          {/* Side-by-side stats */}
          <div className="card overflow-x-auto">
            <div className="section-title text-base">Stats Comparison</div>
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-2 text-slate-500 font-medium">Metric</th>
                  {allEntries.map((e, i) => (
                    <th key={e.handle} className="text-right py-2 font-medium" style={{ color: COLORS[i] }}>{e.handle}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Rating', fn: e => e.user.rating },
                  { label: 'Max Rating', fn: e => e.user.maxRating },
                  { label: 'Contests', fn: e => e.history.length },
                ].map(({ label, fn }) => {
                  const vals = allEntries.map(fn)
                  const best = Math.max(...vals)
                  return (
                    <tr key={label} className="border-b border-slate-800">
                      <td className="py-2 text-slate-400">{label}</td>
                      {allEntries.map((e, i) => (
                        <td key={e.handle} className={`py-2 text-right font-bold ${fn(e) === best ? 'text-emerald-400' : 'text-slate-300'}`}>
                          {fn(e)}{fn(e) === best && allEntries.length > 1 ? ' 👑' : ''}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Overlaid rating chart */}
          <div className="card">
            <div className="section-title text-base">Rating History Comparison</div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <XAxis dataKey="i" tick={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', fontFamily: 'JetBrains Mono', fontSize: 12 }} />
                {allEntries.map((e, i) => (
                  <Line key={e.handle} type="monotone" dataKey={e.handle} stroke={COLORS[i]} strokeWidth={2} dot={false} connectNulls />
                ))}
              </LineChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              {allEntries.map((e, i) => (
                <div key={e.handle} className="flex items-center gap-1 text-xs font-mono">
                  <div className="w-4 h-0.5" style={{ background: COLORS[i] }} />
                  <span style={{ color: COLORS[i] }}>{e.handle}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
