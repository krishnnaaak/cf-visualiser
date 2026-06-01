import { useState } from 'react'
import { useApp } from '../../AppContext.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { getRankColor } from '../../lib/analytics.js'

export default function Contests() {
  const { state } = useApp()
  const { ratingHistory, contestStats } = state
  const [page, setPage] = useState(0)
  const PER_PAGE = 15

  if (!ratingHistory.length) return <div className="p-6 text-slate-400 font-mono">No contest data.</div>

  const sorted = [...ratingHistory].reverse()
  const pageData = sorted.slice(page * PER_PAGE, (page + 1) * PER_PAGE)
  const totalPages = Math.ceil(sorted.length / PER_PAGE)

  const deltaData = ratingHistory.map((c, i) => ({
    i, delta: c.newRating - c.oldRating, contest: c.contestName, rating: c.newRating,
  }))

  const rollingAvg = deltaData.map((d, i) => {
    const slice = deltaData.slice(Math.max(0, i - 4), i + 1)
    return { ...d, rolling: Math.round(slice.reduce((a, b) => a + b.delta, 0) / slice.length) }
  })

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <h2 className="section-title">🏆 Contest Analytics</h2>

      {contestStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Contests', value: contestStats.total },
            { label: 'Win Rate', value: `${contestStats.positiveDeltaRate}%`, color: '#10b981' },
            { label: 'Best Rank', value: `#${contestStats.bestRank}` },
            { label: 'Consistency σ', value: contestStats.stdDev, sub: 'lower = better' },
          ].map(({ label, value, color, sub }) => (
            <div key={label} className="stat-card">
              <div className="stat-label">{label}</div>
              <div className="stat-value" style={color ? { color } : {}}>{value}</div>
              {sub && <div className="text-xs text-slate-500 font-mono">{sub}</div>}
            </div>
          ))}
        </div>
      )}

      {contestStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="stat-label">Avg Delta</div>
            <div className={`stat-value ${contestStats.avgDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {contestStats.avgDelta > 0 ? '+' : ''}{contestStats.avgDelta}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Trend</div>
            <div className={`stat-value text-lg ${contestStats.trend === 'improving' ? 'text-emerald-400' : contestStats.trend === 'declining' ? 'text-rose-400' : 'text-amber-400'}`}>
              {contestStats.trend === 'improving' ? '↗ Improving' : contestStats.trend === 'declining' ? '↘ Declining' : '→ Stable'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Win Streak</div>
            <div className="stat-value text-emerald-400">{contestStats.longestWinStreak}x</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Loss Streak</div>
            <div className="stat-value text-rose-400">{contestStats.longestLoseStreak}x</div>
          </div>
        </div>
      )}

      {/* Delta chart */}
      <div className="card">
        <div className="section-title text-base">Rating Change per Contest</div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={rollingAvg}>
            <XAxis dataKey="i" tick={false} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', fontFamily: 'JetBrains Mono', fontSize: 12 }}
              formatter={(v, name) => [v, name === 'delta' ? 'Change' : '5-contest avg']} />
            <ReferenceLine y={0} stroke="#475569" />
            <Line type="monotone" dataKey="delta" stroke="#6366f1" dot={false} strokeWidth={1.5} />
            <Line type="monotone" dataKey="rolling" stroke="#f59e0b" dot={false} strokeWidth={2} strokeDasharray="4 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Contest table */}
      <div className="card">
        <div className="section-title text-base">Contest History</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-700">
                <th className="pb-2 font-medium">Contest</th>
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 font-medium">Rank</th>
                <th className="pb-2 font-medium">Before</th>
                <th className="pb-2 font-medium">Change</th>
                <th className="pb-2 font-medium">After</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map((c, i) => {
                const delta = c.newRating - c.oldRating
                return (
                  <tr key={i} className="border-b border-slate-800 hover:bg-slate-700/30">
                    <td className="py-2 text-slate-300 max-w-xs truncate pr-4">{c.contestName}</td>
                    <td className="py-2 text-slate-500">{new Date(c.ratingUpdateTimeSeconds * 1000).toLocaleDateString()}</td>
                    <td className="py-2 text-slate-400">#{c.rank}</td>
                    <td className="py-2 text-slate-400">{c.oldRating}</td>
                    <td className={`py-2 font-bold ${delta > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{delta > 0 ? '+' : ''}{delta}</td>
                    <td className="py-2 font-bold" style={{ color: getRankColor(c.newRating) }}>{c.newRating}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex gap-2 mt-4 justify-center">
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} className="btn-ghost text-xs px-3 py-1">← Prev</button>
            <span className="text-slate-400 font-mono text-xs py-1">{page + 1}/{totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1} className="btn-ghost text-xs px-3 py-1">Next →</button>
          </div>
        )}
      </div>
    </div>
  )
}
