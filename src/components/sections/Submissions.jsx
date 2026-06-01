import { useApp } from '../../AppContext.jsx'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = { OK: '#10b981', WRONG_ANSWER: '#f43f5e', TLE: '#f59e0b', MLE: '#8b5cf6', RE: '#ec4899', CE: '#6366f1', other: '#64748b' }

export default function Submissions() {
  const { state } = useApp()
  const { subStats } = state
  if (!subStats) return <div className="p-6 text-slate-400 font-mono">No submission data.</div>

  const verdictData = [
    { name: 'Accepted', value: subStats.accepted, color: COLORS.OK },
    { name: 'Wrong Answer', value: subStats.wrongAnswer, color: COLORS.WRONG_ANSWER },
    { name: 'TLE', value: subStats.tle, color: COLORS.TLE },
    { name: 'MLE', value: subStats.mle, color: COLORS.MLE },
    { name: 'Runtime Error', value: subStats.re, color: COLORS.RE },
    { name: 'Compile Error', value: subStats.ce, color: COLORS.CE },
  ].filter(d => d.value > 0)

  const langData = Object.entries(subStats.langs)
    .sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([name, value]) => ({ name: name.replace(/\s*\d+\s*$/, '').trim(), value }))

  const hourlyData = subStats.hourly.map((count, h) => ({ hour: h, count }))

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <h2 className="section-title">📊 Submission Analytics</h2>

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Submissions', value: subStats.total },
          { label: 'Accuracy', value: `${subStats.accuracy}%`, color: '#10b981' },
          { label: 'Unique Solved', value: subStats.uniqueSolved },
          { label: 'Clean Solver', value: `${subStats.cleanSolverPct}%`, color: '#a78bfa' },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={color ? { color } : {}}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Verdict donut */}
        <div className="card">
          <div className="section-title text-base">Verdict Breakdown</div>
          <div className="flex gap-4 items-center">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={verdictData} cx={75} cy={75} innerRadius={45} outerRadius={70} dataKey="value">
                  {verdictData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-1.5 flex-1">
              {verdictData.map(d => (
                <div key={d.name} className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-slate-300">{d.name}</span>
                  </div>
                  <span className="text-slate-400">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="card space-y-3">
          <div className="section-title text-base">Quality Metrics</div>
          {[
            { label: 'Avg WAs before AC', value: subStats.avgWABeforeAC, good: v => v < 1 },
            { label: 'Clean solve rate', value: `${subStats.cleanSolverPct}%`, good: v => parseInt(v) >= 60 },
            { label: 'Unique attempted', value: subStats.uniqueAttempted },
            { label: 'Languages used', value: Object.keys(subStats.langs).length },
          ].map(({ label, value, good }) => (
            <div key={label} className="flex justify-between items-center py-2 border-b border-slate-700 last:border-0">
              <span className="text-sm text-slate-400 font-mono">{label}</span>
              <span className="font-mono font-bold text-sm" style={{ color: good ? (good(value) ? '#10b981' : '#f43f5e') : '#e2e8f0' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Language chart */}
      <div className="card">
        <div className="section-title text-base mb-4">Language Distribution</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={langData}>
            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', fontFamily: 'JetBrains Mono', fontSize: 12 }} />
            <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Hourly chart */}
      <div className="card">
        <div className="section-title text-base mb-4">Submissions by Hour of Day</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={hourlyData}>
            <XAxis dataKey="hour" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'JetBrains Mono' }} tickFormatter={h => `${h}h`} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', fontFamily: 'JetBrains Mono', fontSize: 12 }} labelFormatter={h => `${h}:00`} />
            <Bar dataKey="count" fill="#10b981" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Graveyard */}
      {subStats.graveyard.length > 0 && (
        <div className="card">
          <div className="section-title text-base mb-3">🪦 Graveyard (Attempted Never Solved)</div>
          <div className="space-y-2">
            {subStats.graveyard.map((g, i) => (
              <a key={i} href={`https://codeforces.com/problemset/problem/${g.problem.contestId}/${g.problem.index}`}
                target="_blank" rel="noreferrer"
                className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-700 transition-colors">
                <div>
                  <span className="text-sm font-mono text-slate-200">{g.problem.name}</span>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {g.problem.tags.slice(0, 3).map(t => <span key={t} className="badge bg-slate-700 text-slate-400">{t}</span>)}
                  </div>
                </div>
                <span className="badge bg-rose-500/20 text-rose-300 border border-rose-500/30">{g.attempts} attempts</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
